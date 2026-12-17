<?php
declare(strict_types=1);

require_once __DIR__ . '/includes/functions.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    exit('Method Not Allowed');
}

verify_csrf();

$id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);
if (!$id || $id < 1) {
    flash('error', 'Invalid student id.');
    redirect('index.php');
}

$student = find_student($id);
if ($student === null) {
    flash('error', 'That student record was not found.');
    redirect('index.php');
}

$statement = db()->prepare('DELETE FROM students WHERE id = ?');
$statement->bind_param('i', $id);
$statement->execute();

flash('success', $student['full_name'] . ' was deleted.');
redirect('index.php');
