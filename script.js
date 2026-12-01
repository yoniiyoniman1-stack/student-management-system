(function () {
  var KEY = "sms.students.v2",
    PER = 8;
  var DEPTS = [
    "Computer Science",
    "Information Technology",
    "Software Engineering",
    "Electrical Engineering",
    "Mathematics",
    "Biology",
    "Accounting",
    "Economics",
  ];
  var SEED = [
    ["RU0101/15", "Abel Tesfaye", "Computer Science", 3, 3.62],
    ["RU0245/16", "Marta Alemu", "Information Technology", 2, 3.85],
    ["RU0388/14", "Dawit Bekele", "Software Engineering", 4, 2.94],
    ["RU0412/16", "Selam Girma", "Mathematics", 2, 3.2],
    ["RU0520/15", "Yonas Kebede", "Computer Science", 3, 1.85],
    ["RU0633/17", "Hanna Worku", "Biology", 1, 3.55],
    ["RU0701/14", "Tesfaye Lemma", "Electrical Engineering", 4, 2.45],
    ["RU0815/16", "Ruth Mekonnen", "Accounting", 2, 3.1],
    ["RU0927/15", "Samuel Assefa", "Economics", 3, 2.2],
    ["RU1034/17", "Bethel Haile", "Computer Science", 1, 3.9],
    ["RU1142/16", "Kaleb Demissie", "Information Technology", 2, 1.7],
    ["RU1259/14", "Liya Tadesse", "Software Engineering", 4, 3.4],
  ].map(function (a) {
    return {
      id: a[0],
      name: a[1],
      email: a[1].split(" ")[0].toLowerCase() + "@example.com",
      dept: a[2],
      year: a[3],
      gpa: a[4],
    };
  });

  var $ = function (s) {
    return document.querySelector(s);
  };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c];
    });
  };
  var state = { list: load(), page: 1, editing: null, onYes: null },
    tt;

  function load() {
    try {
      var r = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(r)) return r;
    } catch (e) {}
    return SEED.slice();
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state.list));
    } catch (e) {
      toast("Could not save in this browser.");
    }
  }
  function toast(m) {
    var t = $("#toast");
    t.textContent = m;
    t.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(function () {
      t.classList.remove("show");
    }, 2000);
  }
  function status(g) {
    return g >= 3.5
      ? "Honors"
      : g >= 2.5
        ? "Good"
        : g >= 2
          ? "Fair"
          : "At risk";
  }
  function hue(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360;
    return h;
  }
  function initials(n) {
    return n
      .split(/\s+/)
      .slice(0, 2)
      .map(function (w) {
        return w[0];
      })
      .join("")
      .toUpperCase();
  }

  var opts = DEPTS.map(function (d) {
    return "<option>" + d + "</option>";
  }).join("");
  $("#fDept").insertAdjacentHTML("beforeend", opts);
  $("#form").elements.dept.innerHTML = opts;

  function filtered() {
    var q = $("#search").value.trim().toLowerCase(),
      d = $("#fDept").value,
      s = $("#fStatus").value,
      o = $("#sort").value;
    var l = state.list.filter(function (x) {
      return (
        (!d || x.dept === d) &&
        (!s || status(x.gpa) === s) &&
        (!q ||
          (x.name + " " + x.id + " " + x.email).toLowerCase().indexOf(q) > -1)
      );
    });
    l.sort(function (a, b) {
      return o === "gpa"
        ? b.gpa - a.gpa
        : o === "year"
          ? a.year - b.year || a.name.localeCompare(b.name)
          : o === "id"
            ? a.id.localeCompare(b.id)
            : a.name.localeCompare(b.name);
    });
    return l;
  }

  function render() {
    var all = state.list,
      l = filtered(),
      pages = Math.max(1, Math.ceil(l.length / PER));
    state.page = Math.min(state.page, pages);
    var start = (state.page - 1) * PER,
      shown = l.slice(start, start + PER);
    $("#rows").innerHTML = shown
      .map(function (s) {
        var st = status(s.gpa),
          h = hue(s.name);
        return (
          "<tr><td><div class='who'><div class='av' style='background:hsl(" +
          h +
          " 65% 50% / .28)'>" +
          esc(initials(s.name)) +
          "</div><div>" +
          esc(s.name) +
          "<span>" +
          esc(s.email) +
          "</span></div></div></td><td class='num'>" +
          esc(s.id) +
          "</td><td>" +
          esc(s.dept) +
          "</td><td class='num'>" +
          s.year +
          "</td><td class='num'>" +
          s.gpa.toFixed(2) +
          "</td><td><span class='chip " +
          st.replace(" ", "").replace("Atrisk", "Risk") +
          "'>" +
          st +
          "</span></td><td class='act'>" +
          "<button class='link' data-edit='" +
          esc(s.id) +
          "'>Edit</button><button class='link del' data-del='" +
          esc(s.id) +
          "'>Delete</button></td></tr>"
        );
      })
      .join("");
    $("#empty").hidden = l.length > 0;
    $("#pageInfo").textContent = l.length
      ? "Showing " +
        (start + 1) +
        "–" +
        (start + shown.length) +
        " of " +
        l.length
      : "No results";
    $("#prev").disabled = state.page <= 1;
    $("#next").disabled = state.page >= pages;

    $("#sTotal").textContent = all.length;
    $("#sGpa").textContent = (
      all.length
        ? all.reduce(function (t, s) {
            return t + s.gpa;
          }, 0) / all.length
        : 0
    ).toFixed(2);
    $("#sHon").textContent = all.filter(function (s) {
      return s.gpa >= 3.5;
    }).length;
    $("#sRisk").textContent = all.filter(function (s) {
      return s.gpa < 2;
    }).length;

    var counts = {};
    all.forEach(function (s) {
      counts[s.dept] = (counts[s.dept] || 0) + 1;
    });
    var keys = Object.keys(counts).sort(function (a, b) {
        return counts[b] - counts[a];
      }),
      max = counts[keys[0]] || 1;
    $("#chart").innerHTML = keys.length
      ? keys
          .map(function (k) {
            return (
              "<div class='bar'><span>" +
              esc(k) +
              "</span><i style='width:" +
              (counts[k] / max) * 100 +
              "%'></i><b>" +
              counts[k] +
              "</b></div>"
            );
          })
          .join("")
      : "<p class='muted'>No students yet.</p>";
  }

  function openForm(s) {
    var f = $("#form").elements;
    state.editing = s ? s.id : null;
    $("#dTitle").textContent = s ? "Edit student" : "Add student";
    f.name.value = s ? s.name : "";
    f.id.value = s ? s.id : "";
    f.email.value = s ? s.email : "";
    f.dept.value = s ? s.dept : DEPTS[0];
    f.year.value = s ? s.year : 1;
    f.gpa.value = s ? s.gpa : "";
    $("#error").textContent = "";
    $("#dialog").showModal();
    f.name.focus();
  }
  function ask(title, msg, yes) {
    $("#cTitle").textContent = title;
    $("#cMsg").textContent = msg;
    state.onYes = yes;
    $("#confirm").showModal();
  }

  $("#add").onclick = function () {
    openForm(null);
  };
  $("#cancel").onclick = function () {
    $("#dialog").close();
  };
  $("#cNo").onclick = function () {
    $("#confirm").close();
  };
  $("#cYes").onclick = function () {
    $("#confirm").close();
    if (state.onYes) state.onYes();
  };
  ["dialog", "confirm"].forEach(function (id) {
    $("#" + id).addEventListener("click", function (e) {
      if (e.target === this) this.close();
    });
  });

  $("#form").onsubmit = function (e) {
    e.preventDefault();
    var f = this.elements,
      gpa = parseFloat(f.gpa.value);
    var s = {
        name: f.name.value.trim(),
        id: f.id.value.trim(),
        email: f.email.value.trim(),
        dept: f.dept.value,
        year: parseInt(f.year.value, 10),
        gpa: gpa,
      },
      err = "";
    if (!s.name || !s.id) err = "Enter the student’s name and ID.";
    else if (!/^\S+@\S+\.\S+$/.test(s.email))
      err = "Enter a valid email address.";
    else if (isNaN(gpa) || gpa < 0 || gpa > 4)
      err = "GPA must be a number from 0 to 4.";
    else if (
      state.list.some(function (x) {
        return (
          x.id.toLowerCase() === s.id.toLowerCase() && x.id !== state.editing
        );
      })
    )
      err = "That student ID is already in use.";
    if (err) {
      $("#error").textContent = err;
      return;
    }
    if (state.editing) {
      state.list = state.list.map(function (x) {
        return x.id === state.editing ? s : x;
      });
      toast(s.name + " updated");
    } else {
      state.list.push(s);
      toast(s.name + " added");
    }
    save();
    render();
    $("#dialog").close();
  };

  $("#rows").onclick = function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var id = b.dataset.edit || b.dataset.del,
      s = state.list.filter(function (x) {
        return x.id === id;
      })[0];
    if (!s) return;
    if (b.dataset.edit) openForm(s);
    else
      ask(
        "Delete student?",
        "This will remove " +
          s.name +
          " (" +
          s.id +
          "). This cannot be undone.",
        function () {
          state.list = state.list.filter(function (x) {
            return x !== s;
          });
          save();
          render();
          toast(s.name + " deleted");
        },
      );
  };

  ["#search", "#fDept", "#fStatus", "#sort"].forEach(function (id) {
    $(id).oninput = function () {
      state.page = 1;
      render();
    };
  });
  $("#prev").onclick = function () {
    state.page--;
    render();
  };
  $("#next").onclick = function () {
    state.page++;
    render();
  };
  $("#reset").onclick = function () {
    ask(
      "Reset sample data?",
      "All current students will be replaced by the 12 sample students.",
      function () {
        state.list = SEED.slice();
        save();
        render();
        toast("Sample data restored");
      },
    );
  };

  $("#export").onclick = function () {
    var q = function (v) {
      return '"' + String(v).replace(/"/g, '""') + '"';
    };
    var rows = [
      ["ID", "Name", "Email", "Department", "Year", "GPA", "Status"],
    ].concat(
      filtered().map(function (s) {
        return [s.id, s.name, s.email, s.dept, s.year, s.gpa, status(s.gpa)];
      }),
    );
    var a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          rows
            .map(function (r) {
              return r.map(q).join(",");
            })
            .join("\n"),
        ],
        { type: "text/csv" },
      ),
    );
    a.download = "students.csv";
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Exported " + (rows.length - 1) + " students");
  };

  $("#theme").onclick = function () {
    var r = document.documentElement,
      dark = r.dataset.theme
        ? r.dataset.theme === "dark"
        : matchMedia("(prefers-color-scheme: dark)").matches;
    r.dataset.theme = dark ? "light" : "dark";
    try {
      localStorage.setItem("sms.theme", r.dataset.theme);
    } catch (e) {}
  };
  try {
    var th = localStorage.getItem("sms.theme");
    if (th) document.documentElement.dataset.theme = th;
  } catch (e) {}
  render();
})();
