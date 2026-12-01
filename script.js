(function () {
  var KEY = "sms.students.v1";
  var DEPTS = ["Computer Science", "Information Technology", "Software Engineering",
    "Electrical Engineering", "Mathematics", "Biology", "Accounting", "Economics"];
  var SEED = [
    { id: "RU0101/15", name: "Abel Tesfaye", email: "abel@example.com", dept: "Computer Science", year: 3, gpa: 3.62 },
    { id: "RU0245/16", name: "Marta Alemu", email: "marta@example.com", dept: "Information Technology", year: 2, gpa: 3.85 },
    { id: "RU0388/14", name: "Dawit Bekele", email: "dawit@example.com", dept: "Software Engineering", year: 4, gpa: 2.94 },
    { id: "RU0412/16", name: "Selam Girma", email: "selam@example.com", dept: "Mathematics", year: 2, gpa: 3.2 }
  ];
  var $ = function (s) { return document.querySelector(s); };
  var students = load(), editingId = null;

  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return SEED.slice();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(students)); }
    catch (e) { say("Could not save changes in this browser."); }
  }
  function say(msg) { $("#status").textContent = msg; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var deptOptions = DEPTS.map(function (d) { return "<option>" + d + "</option>"; }).join("");
  $("#filterDept").insertAdjacentHTML("beforeend", deptOptions);
  $("#form").elements.dept.innerHTML = deptOptions;

  function visible() {
    var q = $("#search").value.trim().toLowerCase(), d = $("#filterDept").value, s = $("#sort").value;
    var list = students.filter(function (st) {
      return (!d || st.dept === d) &&
        (!q || (st.name + " " + st.id + " " + st.email).toLowerCase().indexOf(q) > -1);
    });
    list.sort(function (a, b) {
      if (s === "gpa") return b.gpa - a.gpa;
      if (s === "year") return a.year - b.year || a.name.localeCompare(b.name);
      if (s === "id") return a.id.localeCompare(b.id);
      return a.name.localeCompare(b.name);
    });
    return list;
  }

  function render() {
    var list = visible();
    $("#rows").innerHTML = list.map(function (st) {
      return "<tr><td class='num'>" + esc(st.id) + "</td><td class='name'>" + esc(st.name) +
        "</td><td>" + esc(st.dept) + "</td><td class='num'>" + st.year + "</td><td class='num" +
        (st.gpa < 2 ? " gpa-low" : "") + "'>" + st.gpa.toFixed(2) + "</td><td class='act'>" +
        "<button class='link' data-act='edit' data-id='" + esc(st.id) + "'>Edit</button>" +
        "<button class='link del' data-act='del' data-id='" + esc(st.id) + "'>Delete</button></td></tr>";
    }).join("");
    $("#empty").hidden = list.length > 0;
    $("#statTotal").textContent = students.length;
    var avg = students.length ? students.reduce(function (t, s) { return t + s.gpa; }, 0) / students.length : 0;
    $("#statGpa").textContent = avg.toFixed(2);
    var top = students.slice().sort(function (a, b) { return b.gpa - a.gpa; })[0];
    $("#statTop").textContent = top ? top.name : "-";
  }

  function openDialog(st) {
    var f = $("#form").elements;
    editingId = st ? st.id : null;
    $("#dialogTitle").textContent = st ? "Edit student" : "Add student";
    f.name.value = st ? st.name : ""; f.id.value = st ? st.id : "";
    f.email.value = st ? st.email : ""; f.dept.value = st ? st.dept : DEPTS[0];
    f.year.value = st ? st.year : 1; f.gpa.value = st ? st.gpa : "";
    $("#error").textContent = "";
    $("#dialog").showModal();
    f.name.focus();
  }

  $("#add").addEventListener("click", function () { openDialog(null); });
  $("#cancel").addEventListener("click", function () { $("#dialog").close(); });

  $("#form").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = this.elements, gpa = parseFloat(f.gpa.value);
    var st = { name: f.name.value.trim(), id: f.id.value.trim(), email: f.email.value.trim(),
      dept: f.dept.value, year: parseInt(f.year.value, 10), gpa: gpa };
    var err = "";
    if (!st.name || !st.id) err = "Enter the student’s name and ID.";
    else if (!/^\S+@\S+\.\S+$/.test(st.email)) err = "Enter a valid email address.";
    else if (isNaN(gpa) || gpa < 0 || gpa > 4) err = "GPA must be a number from 0 to 4.";
    else if (students.some(function (s) { return s.id.toLowerCase() === st.id.toLowerCase() && s.id !== editingId; }))
      err = "That student ID is already in use.";
    if (err) { $("#error").textContent = err; return; }

    if (editingId) {
      students = students.map(function (s) { return s.id === editingId ? st : s; });
      say(st.name + " updated.");
    } else { students.push(st); say(st.name + " added."); }
    save(); render(); $("#dialog").close();
  });

  $("#rows").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-act]");
    if (!b) return;
    var st = students.filter(function (s) { return s.id === b.dataset.id; })[0];
    if (!st) return;
    if (b.dataset.act === "edit") openDialog(st);
    else if (confirm("Delete " + st.name + "? This cannot be undone.")) {
      students = students.filter(function (s) { return s !== st; });
      save(); render(); say(st.name + " deleted.");
    }
  });

  ["#search", "#filterDept", "#sort"].forEach(function (id) {
    $(id).addEventListener("input", render);
  });

  $("#export").addEventListener("click", function () {
    var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
    var rows = [["ID", "Name", "Email", "Department", "Year", "GPA"]].concat(
      visible().map(function (s) { return [s.id, s.name, s.email, s.dept, s.year, s.gpa]; }));
    var blob = new Blob([rows.map(function (r) { return r.map(q).join(","); }).join("\n")], { type: "text/csv" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "students.csv"; a.click();
    URL.revokeObjectURL(a.href);
    say("Exported " + (rows.length - 1) + " students to students.csv.");
  });

  render();
})();
