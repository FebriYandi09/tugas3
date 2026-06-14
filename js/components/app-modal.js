(function () {
  window.registerAppModal = function (templates) {
    Vue.component("app-modal", {
      template: templates.appModal,
      props: {
        title: {
          type: String,
          default: "Konfirmasi"
        },
        confirmText: {
          type: String,
          default: "Simpan"
        },
        cancelText: {
          type: String,
          default: "Batal"
        }
      },
      data: function () {
        return {
          isOpen: false
        };
      },
      methods: {
        open: function () {
          this.isOpen = true;
        },
        close: function () {
          this.isOpen = false;
          this.$emit("close");
        },
        confirm: function () {
          this.$emit("confirm");
          this.close();
        }
      }
    });
  };
})();
