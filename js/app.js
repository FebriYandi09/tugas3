(function () {
  var templateMap = {
    stockTable: "./templates/stock-table.html",
    doTracking: "./templates/do-tracking.html",
    orderForm: "./templates/order-form.html",
    statusBadge: "./templates/status-badge.html",
    appModal: "./templates/app-modal.html"
  };

  Vue.filter("currency", function (value) {
    var amount = Number(value || 0);
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(amount);
  });

  Vue.filter("unitBuah", function (value) {
    return value + " buah";
  });

  Vue.filter("tanggalIndonesia", function (value) {
    if (!value) {
      return "-";
    }

    var date = new Date(value);
    if (isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  });

  Promise.all([
    ApiService.fetchData(),
    ApiService.fetchTemplates(templateMap)
  ]).then(function (results) {
    var appData = results[0];
    var templates = results[1];

    registerStatusBadge(templates);
    registerAppModal(templates);
    registerStockTable(templates);
    registerDoTracking(templates);
    registerOrderForm(templates);

    new Vue({
      el: "#app",
      data: {
        tab: "stok",
        navigation: [
          { key: "stok", label: "Stok Bahan Ajar" },
          { key: "tracking", label: "Tracking DO" },
          { key: "order", label: "Pemesanan" }
        ],
        state: appData,
        pendingDelete: null,
        pendingDeleteAction: null
      },
      methods: {
        openDeleteModal: function (payload) {
          this.pendingDelete = payload.item;
          this.pendingDeleteAction = payload.confirm;
          this.$refs.modal.open();
        },
        clearPendingDelete: function () {
          this.pendingDelete = null;
          this.pendingDeleteAction = null;
        },
        confirmDelete: function () {
          if (typeof this.pendingDeleteAction === "function") {
            this.pendingDeleteAction();
          }

          this.clearPendingDelete();
        },
        handleNewDo: function (deliveryOrder) {
          this.state.tracking.unshift(deliveryOrder);
          this.tab = "tracking";
        }
      }
    });
  }).catch(function (error) {
    document.body.innerHTML = "<main class='error-state'><h1>Gagal Memuat Aplikasi</h1><p>" + error.message + "</p></main>";
  });
})();
