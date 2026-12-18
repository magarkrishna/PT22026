<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/functions.php';

$conn = db();
$stats = $conn->query(
    'SELECT COUNT(*) AS total, COUNT(DISTINCT major) AS majors, COALESCE(AVG(year), 0) AS avg_year FROM students'
)->fetch_assoc();

$students = $conn->query(
    'SELECT id, student_no, full_name, email, major, year, created_at
     FROM students
     ORDER BY id DESC'
)->fetch_all(MYSQLI_ASSOC);

$pageTitle = 'Students';
$activePage = 'students';
require __DIR__ . '/includes/header.php';
?>

<section class="hero">
    <div>
        <p class="eyebrow">Records</p>
        <h1>Student Directory</h1>
        <p class="hero-text">Add, view, update, and remove student records stored in MySQL.</p>
    </div>
    <a href="add.php" class="btn btn-primary">+ Add Student</a>
</section>

<section class="stats" aria-label="Student statistics">
    <article class="stat-card">
        <span class="stat-label">Total students</span>
        <strong><?= (int) $stats['total'] ?></strong>
    </article>
    <article class="stat-card">
        <span class="stat-label">Majors represented</span>
        <strong><?= (int) $stats['majors'] ?></strong>
    </article>
    <article class="stat-card">
        <span class="stat-label">Average year</span>
        <strong><?= number_format((float) $stats['avg_year'], 1) ?></strong>
    </article>
</section>

<section class="panel">
    <?php if (count($students) === 0): ?>
        <div class="empty-state">
            <h2>No students yet</h2>
            <p>Start by adding the first student record.</p>
            <a href="add.php" class="btn btn-primary">Add a student</a>
        </div>
    <?php else: ?>
        <div class="table-wrap">
            <table class="data-table">
                <thead>
                <tr>
                    <th>Student No.</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Major</th>
                    <th>Year</th>
                    <th>Added</th>
                    <th class="actions-col">Actions</th>
                </tr>
                </thead>
                <tbody>
                <?php foreach ($students as $student): ?>
                    <tr>
                        <td><span class="badge"><?= e($student['student_no']) ?></span></td>
                        <td class="strong"><?= e($student['full_name']) ?></td>
                        <td><?= e($student['email']) ?></td>
                        <td><?= e($student['major']) ?></td>
                        <td>Year <?= (int) $student['year'] ?></td>
                        <td class="muted"><?= e(date('M j, Y', strtotime((string) $student['created_at']))) ?></td>
                        <td>
                            <div class="row-actions">
                                <a class="btn btn-small btn-ghost" href="edit.php?id=<?= (int) $student['id'] ?>">Edit</a>
                                <form
                                    method="post"
                                    action="delete.php"
                                    data-confirm="Delete <?= e($student['full_name']) ?>? This cannot be undone."
                                >
                                    <?= csrf_field() ?>
                                    <input type="hidden" name="id" value="<?= (int) $student['id'] ?>">
                                    <button type="submit" class="btn btn-small btn-danger">Delete</button>
                                </form>
                            </div>
                        </td>
                    </tr>
                <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php endif; ?>
</section>

<?php require __DIR__ . '/includes/footer.php'; ?>
