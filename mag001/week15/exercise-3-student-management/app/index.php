<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

$pdo = db();

// Simple search support (?q=...)
$q = trim((string) ($_GET['q'] ?? ''));

if ($q !== '') {
    $stmt = $pdo->prepare(
        'SELECT * FROM students
         WHERE student_no LIKE :term OR full_name LIKE :term
            OR email LIKE :term OR program LIKE :term
         ORDER BY created_at DESC'
    );
    $stmt->execute([':term' => '%' . $q . '%']);
} else {
    $stmt = $pdo->query('SELECT * FROM students ORDER BY created_at DESC');
}

$students = $stmt->fetchAll();
$total    = (int) $pdo->query('SELECT COUNT(*) FROM students')->fetchColumn();

$title = 'Students';
require __DIR__ . '/partials/header.php';
?>

<div class="page-head">
    <div>
        <p class="kicker">Dashboard</p>
        <h1>Registered students</h1>
        <p class="muted"><?= $total ?> record<?= $total === 1 ? '' : 's' ?> in the database.</p>
    </div>

    <form class="search" method="get" action="index.php" role="search">
        <input type="search" name="q" value="<?= e($q) ?>" placeholder="Search name, ID, email…" aria-label="Search students">
        <button class="btn" type="submit">Search</button>
        <?php if ($q !== ''): ?>
            <a class="btn btn-ghost" href="index.php">Clear</a>
        <?php endif; ?>
    </form>
</div>

<?php if (!$students): ?>
    <div class="empty">
        <h2>No students found</h2>
        <p class="muted">
            <?= $q !== '' ? 'Nothing matches “' . e($q) . '”.' : 'Add your first record to get started.' ?>
        </p>
        <a class="btn btn-primary" href="add.php">+ Add student</a>
    </div>
<?php else: ?>
    <div class="table-card">
        <table>
            <thead>
            <tr>
                <th>Student No.</th>
                <th>Full name</th>
                <th>Email</th>
                <th>Program</th>
                <th class="center">Year</th>
                <th class="right">Actions</th>
            </tr>
            </thead>
            <tbody>
            <?php foreach ($students as $student): ?>
                <tr>
                    <td><span class="mono"><?= e($student['student_no']) ?></span></td>
                    <td class="strong"><?= e($student['full_name']) ?></td>
                    <td class="muted"><?= e($student['email']) ?></td>
                    <td><?= e($student['program']) ?></td>
                    <td class="center"><span class="badge">Y<?= e($student['year_level']) ?></span></td>
                    <td class="right actions">
                        <a class="btn btn-sm btn-ghost" href="edit.php?id=<?= (int) $student['id'] ?>">Edit</a>
                        <form method="post" action="delete.php" class="inline"
                              onsubmit="return confirm('Delete <?= e($student['full_name']) ?>? This cannot be undone.');">
                            <input type="hidden" name="id" value="<?= (int) $student['id'] ?>">
                            <button class="btn btn-sm btn-danger" type="submit">Delete</button>
                        </form>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>
    </div>
<?php endif; ?>

<?php require __DIR__ . '/partials/footer.php'; ?>
