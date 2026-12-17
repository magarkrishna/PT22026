<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

$pdo = db();
$id  = (int) ($_GET['id'] ?? $_POST['id'] ?? 0);

$stmt = $pdo->prepare('SELECT * FROM students WHERE id = :id');
$stmt->execute([':id' => $id]);
$student = $stmt->fetch();

if (!$student) {
    flash('error', 'That student record does not exist.');
    redirect('index.php');
}

$errors = [];
$data   = [
    'student_no' => $student['student_no'],
    'full_name'  => $student['full_name'],
    'email'      => $student['email'],
    'program'    => $student['program'],
    'year_level' => (int) $student['year_level'],
];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    [$data, $errors] = validate_student($_POST);

    if (!$errors) {
        try {
            $update = $pdo->prepare(
                'UPDATE students
                    SET student_no = :student_no,
                        full_name  = :full_name,
                        email      = :email,
                        program    = :program,
                        year_level = :year_level
                  WHERE id = :id'
            );
            $update->execute([
                ':student_no' => $data['student_no'],
                ':full_name'  => $data['full_name'],
                ':email'      => $data['email'],
                ':program'    => $data['program'],
                ':year_level' => $data['year_level'],
                ':id'         => $id,
            ]);

            flash('success', 'Student “' . $data['full_name'] . '” was updated.');
            redirect('index.php');
        } catch (PDOException $e) {
            $errors['student_no'] = $e->getCode() === '23000'
                ? 'That student number already exists.'
                : 'Could not update the record: ' . $e->getMessage();
        }
    }
}

$title = 'Edit student';
require __DIR__ . '/partials/header.php';
?>

<div class="page-head">
    <div>
        <p class="kicker">Update</p>
        <h1>Edit student</h1>
        <p class="muted">Record #<?= (int) $student['id'] ?></p>
    </div>
    <a class="btn btn-ghost" href="index.php">&larr; Back to list</a>
</div>

<div class="card form-card">
    <form method="post" action="edit.php?id=<?= (int) $id ?>" novalidate>
        <input type="hidden" name="id" value="<?= (int) $id ?>">

        <div class="grid-2">
            <div class="field <?= isset($errors['student_no']) ? 'has-error' : '' ?>">
                <label for="student_no">Student number *</label>
                <input id="student_no" name="student_no" value="<?= e($data['student_no']) ?>" required>
                <?php if (isset($errors['student_no'])): ?><p class="error"><?= e($errors['student_no']) ?></p><?php endif; ?>
            </div>

            <div class="field <?= isset($errors['year_level']) ? 'has-error' : '' ?>">
                <label for="year_level">Year level *</label>
                <select id="year_level" name="year_level">
                    <?php for ($y = 1; $y <= 6; $y++): ?>
                        <option value="<?= $y ?>" <?= (int) $data['year_level'] === $y ? 'selected' : '' ?>>Year <?= $y ?></option>
                    <?php endfor; ?>
                </select>
                <?php if (isset($errors['year_level'])): ?><p class="error"><?= e($errors['year_level']) ?></p><?php endif; ?>
            </div>
        </div>

        <div class="field <?= isset($errors['full_name']) ? 'has-error' : '' ?>">
            <label for="full_name">Full name *</label>
            <input id="full_name" name="full_name" value="<?= e($data['full_name']) ?>" required>
            <?php if (isset($errors['full_name'])): ?><p class="error"><?= e($errors['full_name']) ?></p><?php endif; ?>
        </div>

        <div class="field <?= isset($errors['email']) ? 'has-error' : '' ?>">
            <label for="email">Email *</label>
            <input id="email" name="email" type="email" value="<?= e($data['email']) ?>" required>
            <?php if (isset($errors['email'])): ?><p class="error"><?= e($errors['email']) ?></p><?php endif; ?>
        </div>

        <div class="field <?= isset($errors['program']) ? 'has-error' : '' ?>">
            <label for="program">Program *</label>
            <input id="program" name="program" value="<?= e($data['program']) ?>" required>
            <?php if (isset($errors['program'])): ?><p class="error"><?= e($errors['program']) ?></p><?php endif; ?>
        </div>

        <div class="form-actions">
            <button class="btn btn-primary" type="submit">Update student</button>
            <a class="btn btn-ghost" href="index.php">Cancel</a>
        </div>
    </form>
</div>

<?php require __DIR__ . '/partials/footer.php'; ?>
