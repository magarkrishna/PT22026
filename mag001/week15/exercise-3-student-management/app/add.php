<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

$pdo    = db();
$errors = [];
$data   = ['student_no' => '', 'full_name' => '', 'email' => '', 'program' => '', 'year_level' => 1];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    [$data, $errors] = validate_student($_POST);

    if (!$errors) {
        try {
            $stmt = $pdo->prepare(
                'INSERT INTO students (student_no, full_name, email, program, year_level)
                 VALUES (:student_no, :full_name, :email, :program, :year_level)'
            );
            $stmt->execute([
                ':student_no' => $data['student_no'],
                ':full_name'  => $data['full_name'],
                ':email'      => $data['email'],
                ':program'    => $data['program'],
                ':year_level' => $data['year_level'],
            ]);

            flash('success', 'Student “' . $data['full_name'] . '” was added.');
            redirect('index.php');
        } catch (PDOException $e) {
            // 1062 = duplicate key (student_no is UNIQUE)
            $errors['student_no'] = $e->getCode() === '23000'
                ? 'That student number already exists.'
                : 'Could not save the record: ' . $e->getMessage();
        }
    }
}

$title = 'Add student';
require __DIR__ . '/partials/header.php';
?>

<div class="page-head">
    <div>
        <p class="kicker">Create</p>
        <h1>Add a student</h1>
        <p class="muted">Fields marked * are required.</p>
    </div>
    <a class="btn btn-ghost" href="index.php">&larr; Back to list</a>
</div>

<div class="card form-card">
    <form method="post" action="add.php" novalidate>
        <div class="grid-2">
            <div class="field <?= isset($errors['student_no']) ? 'has-error' : '' ?>">
                <label for="student_no">Student number *</label>
                <input id="student_no" name="student_no" value="<?= e($data['student_no']) ?>" placeholder="2024001" required>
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
            <input id="full_name" name="full_name" value="<?= e($data['full_name']) ?>" placeholder="Krishna Magar" required>
            <?php if (isset($errors['full_name'])): ?><p class="error"><?= e($errors['full_name']) ?></p><?php endif; ?>
        </div>

        <div class="field <?= isset($errors['email']) ? 'has-error' : '' ?>">
            <label for="email">Email *</label>
            <input id="email" name="email" type="email" value="<?= e($data['email']) ?>" placeholder="student@example.com" required>
            <?php if (isset($errors['email'])): ?><p class="error"><?= e($errors['email']) ?></p><?php endif; ?>
        </div>

        <div class="field <?= isset($errors['program']) ? 'has-error' : '' ?>">
            <label for="program">Program *</label>
            <input id="program" name="program" value="<?= e($data['program']) ?>" placeholder="Software Engineering" required>
            <?php if (isset($errors['program'])): ?><p class="error"><?= e($errors['program']) ?></p><?php endif; ?>
        </div>

        <div class="form-actions">
            <button class="btn btn-primary" type="submit">Save student</button>
            <a class="btn btn-ghost" href="index.php">Cancel</a>
        </div>
    </form>
</div>

<?php require __DIR__ . '/partials/footer.php'; ?>
