(function () {
  function createOrderForm(doNumber) {
    var today = new Date().toISOString().slice(0, 10);

    return {
      doNumber: doNumber || "",
      nim: "",
      nama: "",
      ekspedisi: "",
      paketKode: "",
      tanggalKirim: today,
      total: 0
    };
  }

  window.registerOrderForm = function (templates) {
    Vue.component("order-form", {
      template: templates.orderForm,
      props: {
        paketList: {
          type: Array,
          default: function () {
            return [];
          }
        },
        ekspedisiList: {
          type: Array,
          default: function () {
            return [];
          }
        },
        trackingItems: {
          type: Array,
          default: function () {
            return [];
          }
        }
      },
      data: function () {
        return {
          form: createOrderForm(ApiService.getNextDoNumber(this.trackingItems)),
          errors: []
        };
      },
      computed: {
        selectedPaket: function () {
          return this.paketList.find(function (paket) {
            return paket.kode === this.form.paketKode;
          }, this) || null;
        },
        formattedTanggalKirim: function () {
          return this.form.tanggalKirim;
        }
      },
      watch: {
        trackingItems: {
          deep: true,
          immediate: true,
          handler: function (items) {
            if (!this.form.doNumber || this.errors.length === 0) {
              this.form.doNumber = ApiService.getNextDoNumber(items);
            }
          }
        },
        "form.paketKode": function (paketKode) {
          var paket = this.paketList.find(function (item) {
            return item.kode === paketKode;
          });

          this.form.total = paket ? Number(paket.harga || 0) : 0;
        },
        "form.nim": function (value) {
          this.form.nim = (value || "").replace(/\D/g, "");
        }
      },
      methods: {
        submitOrder: function () {
          this.errors = this.validateForm();
          if (this.errors.length > 0 || !this.selectedPaket) {
            return;
          }

          this.$emit("created", {
            doNumber: this.form.doNumber,
            nim: this.form.nim.trim(),
            nama: this.form.nama.trim(),
            status: "Diproses",
            ekspedisi: this.form.ekspedisi,
            tanggalKirim: this.form.tanggalKirim,
            paket: this.selectedPaket.kode,
            total: this.form.total,
            perjalanan: [
              {
                waktu: new Date().toLocaleString("sv-SE").replace("T", " "),
                keterangan: "Delivery order dibuat dari form pemesanan."
              }
            ]
          });

          this.resetForm();
        },
        resetForm: function () {
          this.errors = [];
          this.form = createOrderForm(ApiService.getNextDoNumber(this.trackingItems));
        },
        validateForm: function () {
          var errors = [];

          if (!this.form.doNumber) {
            errors.push("Nomor DO belum tergenerate.");
          }
          if (!this.form.nim || this.form.nim.length < 8) {
            errors.push("NIM harus diisi minimal 8 digit angka.");
          }
          if (!this.form.nama.trim()) {
            errors.push("Nama penerima wajib diisi.");
          }
          if (!this.form.ekspedisi) {
            errors.push("Ekspedisi wajib dipilih.");
          }
          if (!this.form.paketKode) {
            errors.push("Paket bahan ajar wajib dipilih.");
          }
          if (!this.form.tanggalKirim) {
            errors.push("Tanggal kirim wajib diisi.");
          }

          return errors;
        }
      }
    });
  };
})();
