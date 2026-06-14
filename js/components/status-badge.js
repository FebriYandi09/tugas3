(function () {
  window.registerStatusBadge = function (templates) {
    Vue.component("status-badge", {
      template: templates.statusBadge,
      props: {
        qty: {
          type: Number,
          required: true
        },
        safety: {
          type: Number,
          required: true
        }
      },
      computed: {
        badgeClass: function () {
          if (this.qty === 0) {
            return "status status--danger";
          }

          if (this.qty < this.safety) {
            return "status status--warning";
          }

          return "status status--safe";
        },
        badgeIcon: function () {
          if (this.qty === 0) {
            return "!";
          }

          if (this.qty < this.safety) {
            return "!";
          }

          return "OK";
        },
        badgeText: function () {
          if (this.qty === 0) {
            return "Kosong";
          }

          if (this.qty < this.safety) {
            return "Menipis";
          }

          return "Aman";
        }
      }
    });
  };
})();
