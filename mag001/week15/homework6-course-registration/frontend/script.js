(() => {
  const $ = (id) => document.getElementById(id);
  const flash = $("flash");
  const courseList = $("courseList");
  const courseSelect = $("course_id");
  const regBody = $("regBody");
  const form = $("regForm");

  let courses = [];

  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[ch]));

  const formatDate = (value) => {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value || "";
    return d.toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const showFlash = (message, type = "ok") => {
    flash.textContent = message;
    flash.className = "flash " + type;
    flash.hidden = false;
  };

  const hideFlash = () => {
    flash.hidden = true;
  };

  async function api(path, options = {}) {
    const res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
    let data = {};
    try {
      data = await res.json();
    } catch (_) {
      data = {};
    }
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function renderCourses() {
    if (!courses.length) {
      courseList.innerHTML = '<p class="empty">No courses available.</p>';
      return;
    }

    courseList.innerHTML = courses
      .map((c) => {
        const full = Number(c.seats_left) <= 0;
        return `
        <article class="course ${full ? "is-full" : ""}" data-id="${c.id}">
          <div>
            <span class="course-code">${esc(c.code)}</span>
            <h3>${esc(c.title)}</h3>
            <p>${esc(c.instructor)} · ${c.credits} credits · ${esc(c.schedule)}</p>
          </div>
          <div class="course-side">
            <span class="seats"><b>${c.seats_left}</b> / ${c.capacity} seats left</span>
            <button class="btn btn-small" type="button" data-pick="${c.id}" ${full ? "disabled" : ""}>
              ${full ? "Full" : "Register"}
            </button>
          </div>
        </article>`;
      })
      .join("");
  }

  function renderCourseSelect(selected) {
    const current = selected ?? courseSelect.value;
    courseSelect.innerHTML =
      '<option value="">Select a course</option>' +
      courses
        .map((c) => {
          const full = Number(c.seats_left) <= 0;
          return `<option value="${c.id}" ${full ? "disabled" : ""}>
            ${esc(c.code)} - ${esc(c.title)} (${full ? "Full" : c.seats_left + " seats left"})
          </option>`;
        })
        .join("");
    if (courses.some((c) => String(c.id) === String(current) && Number(c.seats_left) > 0)) {
      courseSelect.value = String(current);
    }
  }

  function renderStats(regs) {
    const seats = courses.reduce((sum, c) => sum + Number(c.seats_left), 0);
    $("statCourses").textContent = courses.length;
    $("statSeats").textContent = seats;
    $("statRegs").textContent = regs.length;
    $("regCount").textContent = `${regs.length} registration${regs.length === 1 ? "" : "s"}`;
  }

  function renderRegistrations(regs) {
    if (!regs.length) {
      regBody.innerHTML = '<tr><td colspan="6" class="empty">No students registered yet.</td></tr>';
      return;
    }
    regBody.innerHTML = regs
      .map(
        (r) => `
      <tr>
        <td>${r.id}</td>
        <td>
          <span class="cell-name">${esc(r.full_name)}</span>
          <span class="cell-sub">${esc(r.student_no)}</span>
        </td>
        <td>${esc(r.email)}</td>
        <td>
          <span class="course-code">${esc(r.course_code)}</span>
          ${esc(r.course_title)}
        </td>
        <td>${esc(formatDate(r.registered_at))}</td>
        <td><button class="btn btn-small" type="button" data-remove="${r.id}">Remove</button></td>
      </tr>`
      )
      .join("");
  }

  async function loadAll(selectedCourse) {
    const [courseData, regData] = await Promise.all([
      api("/api/courses"),
      api("/api/registrations"),
    ]);
    courses = courseData;
    renderCourses();
    renderCourseSelect(selectedCourse);
    renderStats(regData);
    renderRegistrations(regData);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideFlash();
    const payload = {
      student_no: $("student_no").value.trim(),
      full_name: $("full_name").value.trim(),
      email: $("email").value.trim(),
      course_id: Number(courseSelect.value),
    };
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const created = await api("/api/registrations", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      form.reset();
      await loadAll();
      showFlash(`${created.full_name} registered for ${created.course_code} - ${created.course_title}.`);
      $("registrations").scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (err) {
      showFlash(err.message, "err");
    } finally {
      button.disabled = false;
    }
  });

  courseList.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-pick]");
    if (!btn) return;
    hideFlash();
    courseSelect.value = btn.getAttribute("data-pick");
    document.getElementById("register").scrollIntoView({ behavior: "smooth", block: "center" });
    $("student_no").focus({ preventScroll: true });
  });

  regBody.addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-remove]");
    if (!btn) return;
    const id = btn.getAttribute("data-remove");
    if (!window.confirm("Remove this registration?")) return;
    hideFlash();
    btn.disabled = true;
    try {
      const res = await api(`/api/registrations/${id}`, { method: "DELETE" });
      await loadAll();
      showFlash(res.message || "Registration removed.");
    } catch (err) {
      showFlash(err.message, "err");
      btn.disabled = false;
    }
  });

  loadAll().catch((err) => {
    courseList.innerHTML = `<p class="empty">Could not load courses: ${esc(err.message)}</p>`;
    showFlash("Could not reach the API. Is the backend running?", "err");
  });
})();
