<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/functions.php';

$data = [
    'student_no' => '',
    'full_name' => '',
    'email' => '',
    'major' => '',
    'year' => '',
];
$errors = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    ['data' => $data, 'errors' => $errors] = validate_student($_POST);

    if ($errors === []) {
        try {
            $statement = db()->prepare(
                'INSERT INTO students (student_no, full_name, email, major, year)
                 VALUES (?, ?, ?, ?, ?)'
            );
            $year = (int) $data['year'];
            $statement->bind_param(
                'ssssi',
                $data['student_no'],
                $data['full_name'],
                $data['email'],
                $data['major'],
                $year
            );
            $statement->execute();

            flash('success', $data['full_name'] . ' was added successfully.');
            redirect('index.php');
        } catch (mysqli_sql_exception $exception) {
            if ($exception->getCode() === 1062) {
                $errors['student_no'] = 'That student number is already registered.';
            } else {
                throw $exception;
            }
        }
    }
}

$pageTitle = 'Add Student';
$activePage = 'add';
$formAction = 'add.php';
$submitLabel = 'Add Student';
require __DIR__ . '/includes/header.php';
?>

<section class="page-head">
    <p class="eyebrow">New record</p>
    <h1>Add a Student</h1>
    <p>Enter the student's details below. All fields are required.</p>
</section>

<?php if ($errors !== []): ?>
    <div class="alert alert-error">Please correct the highlighted fields.</div>
<?php endif; ?>

<?php require __DIR__ . '/includes/student_form.php'; ?>

<?php require __DIR__ . '/includes/footer.php'; ?>
