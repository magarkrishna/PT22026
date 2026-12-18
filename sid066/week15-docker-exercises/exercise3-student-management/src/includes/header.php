<?php
$pageTitle = $pageTitle ?? 'Student Management System';
$activePage = $activePage ?? '';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= e($pageTitle) ?> | Student Manager</title>
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>
<header class="topbar">
    <div class="container topbar-inner">
        <a class="brand" href="index.php">
            <span class="brand-mark">SMS</span>
            <span>Student Manager</span>
        </a>
        <nav class="nav" aria-label="Main navigation">
            <a href="index.php" class="<?= $activePage === 'students' ? 'active' : '' ?>">Students</a>
            <a href="add.php" class="<?= $activePage === 'add' ? 'active' : '' ?>">Add Student</a>
            <a href="health.php" target="_blank" rel="noopener">Health API</a>
        </nav>
    </div>
</header>

<main class="container page">
    <?php foreach (take_flashes() as $flash): ?>
        <div class="alert alert-<?= e($flash['type']) ?>" role="status">
            <?= e($flash['message']) ?>
        </div>
    <?php endforeach; ?>
