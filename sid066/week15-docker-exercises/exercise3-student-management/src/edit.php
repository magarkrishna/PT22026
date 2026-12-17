<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/functions.php';

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
if (!$id || $id < 1) {
    flash('error', 'Invalid student id.');
    redirect('index.php');
}

$student = find_student($id);
if ($student === null) {
    flash('error', 'That student record was not found.');
    redirect('index.php');
}

$data = $student;
$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    ['data' => $data, 'errors' => $errors] = validate_student($_POST);

    if ($errors === []) {
        try {
            $statement = db()->prepare(
                'UPDATE students
                 SET student_no = ?, full_name = ?, email = ?, major = ?, year = ?
                 WHERE id = ?'
            );
            $year = (int) $data['year'];
            $statement->bind_param(
                'ssssii',
                $data['student_no'],
                $data['full_name'],
                $data['email'],
                $data['major'],
                $year,
                $id
            );
            $statement->execute();

            flash('success', $data['full_name'] . ' was updated successfully.');
            redirect('index.php');
        } catch (mysqli_sql_exception $exception) {
            if ($exception->getCode() === 1062) {
                $errors['student_no'] = 'That student number is already registered.';
            } else {
                throw $exception;
            }
        }
    }

    // Keep the record id available for the form action if validation failed.
    $data['id'] = $id;
}

$pageTitle = 'Edit Student';
$activePage = 'students';
$formAction = 'edit.php?id=' . $id;
$submitLabel = 'Save Changes';
require __DIR__ . '/includes/header.php';
?>

<section class="page-head">
    <p class="eyebrow">Update record</p>
    <h1>Edit Student</h1>
    <p>Change the details for <strong><?= e($student['full_name']) ?></strong>.</p>
</section>

<?php if ($errors !== []): ?>
    <div class="alert alert-error">Please correct the highlighted fields.</div>
<?php endif; ?>

<?php require __DIR__ . '/includes/student_form.php'; ?>

<?php require __DIR__ . '/includes/footer.php'; ?>
