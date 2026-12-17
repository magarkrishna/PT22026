<?php
declare(strict_types=1);
require __DIR__ . '/config.php';

$pdo = db();

// Only allow POST — deletion must never happen on a plain link click
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    flash('error', 'Invalid request method.');
    redirect('index.php');
}

$id = (int) ($_POST['id'] ?? 0);

if ($id <= 0) {
    flash('error', 'Missing student id.');
    redirect('index.php');
}

$stmt = $pdo->prepare('SELECT full_name FROM students WHERE id = :id');
$stmt->execute([':id' => $id]);
$student = $stmt->fetch();

if (!$student) {
    flash('error', 'That student record does not exist.');
    redirect('index.php');
}

$delete = $pdo->prepare('DELETE FROM students WHERE id = :id');
$delete->execute([':id' => $id]);

flash('success', 'Student “' . $student['full_name'] . '” was deleted.');
redirect('index.php');
