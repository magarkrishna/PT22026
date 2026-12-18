<?php
/**
 * Shared add/edit form.
 *
 * Expected variables:
 * @var string $formAction
 * @var string $submitLabel
 * @var array  $data
 * @var array  $errors
 */
?>
<form class="form-card" method="post" action="<?= e($formAction) ?>" novalidate>
    <?= csrf_field() ?>

    <div class="form-grid">
        <div class="form-group <?= isset($errors['student_no']) ? 'has-error' : '' ?>">
            <label for="student_no">Student number</label>
            <input
                type="text"
                id="student_no"
                name="student_no"
                value="<?= e($data['student_no'] ?? '') ?>"
                placeholder="e.g. 2024001"
                maxlength="20"
                required
            >
            <?php if (isset($errors['student_no'])): ?>
                <small class="field-error"><?= e($errors['student_no']) ?></small>
            <?php else: ?>
                <small class="field-hint">3-20 letters, digits, or hyphens.</small>
            <?php endif; ?>
        </div>

        <div class="form-group <?= isset($errors['full_name']) ? 'has-error' : '' ?>">
            <label for="full_name">Full name</label>
            <input
                type="text"
                id="full_name"
                name="full_name"
                value="<?= e($data['full_name'] ?? '') ?>"
                placeholder="e.g. Alice Chen"
                maxlength="100"
                required
            >
            <?php if (isset($errors['full_name'])): ?>
                <small class="field-error"><?= e($errors['full_name']) ?></small>
            <?php endif; ?>
        </div>

        <div class="form-group <?= isset($errors['email']) ? 'has-error' : '' ?>">
            <label for="email">Email</label>
            <input
                type="email"
                id="email"
                name="email"
                value="<?= e($data['email'] ?? '') ?>"
                placeholder="student@example.com"
                maxlength="120"
                required
            >
            <?php if (isset($errors['email'])): ?>
                <small class="field-error"><?= e($errors['email']) ?></small>
            <?php endif; ?>
        </div>

        <div class="form-group <?= isset($errors['major']) ? 'has-error' : '' ?>">
            <label for="major">Major</label>
            <input
                type="text"
                id="major"
                name="major"
                value="<?= e($data['major'] ?? '') ?>"
                placeholder="e.g. Software Engineering"
                maxlength="100"
                required
            >
            <?php if (isset($errors['major'])): ?>
                <small class="field-error"><?= e($errors['major']) ?></small>
            <?php endif; ?>
        </div>

        <div class="form-group <?= isset($errors['year']) ? 'has-error' : '' ?>">
            <label for="year">Year of study</label>
            <select id="year" name="year" required>
                <option value="">Select year</option>
                <?php for ($year = 1; $year <= 4; $year++): ?>
                    <option value="<?= $year ?>" <?= (string) ($data['year'] ?? '') === (string) $year ? 'selected' : '' ?>>
                        Year <?= $year ?>
                    </option>
                <?php endfor; ?>
            </select>
            <?php if (isset($errors['year'])): ?>
                <small class="field-error"><?= e($errors['year']) ?></small>
            <?php endif; ?>
        </div>
    </div>

    <div class="form-actions">
        <button type="submit" class="btn btn-primary"><?= e($submitLabel) ?></button>
        <a href="index.php" class="btn btn-ghost">Cancel</a>
    </div>
</form>
