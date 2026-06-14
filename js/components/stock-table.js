(function () {
  function createEmptyForm() {
    return {
      kode: "",
      judul: "",
      kategori: "",
      upbjj: "",
      lokasiRak: "",
      harga: 0,
      qty: 0,
      safety: 0,
      catatanHTML: ""
    };
  }

  function cloneItem(item, index) {
    return Object.assign({ __id: Date.now() + index }, item);
  }

  function toNumber(value) {
    var parsed = Number(value);
    return isNaN(parsed) ? 0 : parsed;
  }

  window.registerStockTable = function (templates) {
    Vue.component("ba-stock-table", {
      template: templates.stockTable,
      props: {
        initialItems: {
          type: Array,
          default: function () {
            return [];
          }
        },
        upbjjList: {
          type: Array,
          default: function () {
            return [];
          }
        },
        kategoriList: {
          type: Array,
          default: function () {
            return [];
          }
        }
      },
      data: function () {
        return {
          items: this.initialItems.map(cloneItem),
          filters: {
            upbjj: "",
            kategori: "",
            reminderOnly: false,
            sortBy: "judul",
            sortDir: "asc"
          },
          hoveredId: null,
          createForm: createEmptyForm(),
          editForm: createEmptyForm(),
          createErrors: [],
          editErrors: [],
          editingId: null
        };
      },
      computed: {
        totalItems: function () {
          return this.items.length;
        },
        reminderCount: function () {
          return this.items.filter(function (item) {
            return item.qty < item.safety || item.qty === 0;
          }).length;
        },
        kategoriOptions: function () {
          var selectedUpbjj = this.filters.upbjj;
          if (!selectedUpbjj) {
            return [];
          }

          var usedKategori = this.items
            .filter(function (item) {
              return item.upbjj === selectedUpbjj;
            })
            .map(function (item) {
              return item.kategori;
            });

          return this.kategoriList.filter(function (kategori) {
            return usedKategori.indexOf(kategori) !== -1;
          });
        },
        filteredItems: function () {
          var items = this.items.slice();
          var filters = this.filters;

          items = items.filter(function (item) {
            var isMatchUpbjj = !filters.upbjj || item.upbjj === filters.upbjj;
            var isMatchKategori = !filters.kategori || item.kategori === filters.kategori;
            var isReminder = !filters.reminderOnly || item.qty < item.safety || item.qty === 0;
            return isMatchUpbjj && isMatchKategori && isReminder;
          });

          items.sort(function (a, b) {
            var left;
            var right;

            if (filters.sortBy === "harga") {
              left = a.harga;
              right = b.harga;
            } else if (filters.sortBy === "qty") {
              left = a.qty;
              right = b.qty;
            } else {
              left = (a.judul || "").toLowerCase();
              right = (b.judul || "").toLowerCase();
            }

            if (left < right) {
              return filters.sortDir === "asc" ? -1 : 1;
            }

            if (left > right) {
              return filters.sortDir === "asc" ? 1 : -1;
            }

            return 0;
          });

          return items;
        }
      },
      watch: {
        initialItems: {
          deep: true,
          handler: function (nextItems) {
            this.items = nextItems.map(cloneItem);
          }
        },
        "filters.upbjj": function () {
          if (this.kategoriOptions.indexOf(this.filters.kategori) === -1) {
            this.filters.kategori = "";
          }
        },
        "createForm.kode": function (value) {
          this.createForm.kode = (value || "").toUpperCase();
        },
        "editForm.kode": function (value) {
          this.editForm.kode = (value || "").toUpperCase();
        }
      },
      methods: {
        resetFilters: function () {
          this.filters = {
            upbjj: "",
            kategori: "",
            reminderOnly: false,
            sortBy: "judul",
            sortDir: "asc"
          };
        },
        showTooltip: function (id) {
          this.hoveredId = id;
        },
        hideTooltip: function () {
          this.hoveredId = null;
        },
        submitCreate: function () {
          this.createErrors = this.validateForm(this.createForm);
          if (this.createErrors.length > 0) {
            return;
          }

          this.items.unshift(this.buildItem(this.createForm));
          this.createForm = createEmptyForm();
        },
        startEdit: function (item) {
          this.editingId = item.__id;
          this.editErrors = [];
          this.editForm = {
            kode: item.kode,
            judul: item.judul,
            kategori: item.kategori,
            upbjj: item.upbjj,
            lokasiRak: item.lokasiRak,
            harga: item.harga,
            qty: item.qty,
            safety: item.safety,
            catatanHTML: item.catatanHTML
          };
        },
        cancelEdit: function () {
          this.editingId = null;
          this.editErrors = [];
          this.editForm = createEmptyForm();
        },
        submitEdit: function () {
          this.editErrors = this.validateForm(this.editForm);
          if (this.editErrors.length > 0 || this.editingId === null) {
            return;
          }

          var updated = this.buildItem(this.editForm);
          var index = this.items.findIndex(function (item) {
            return item.__id === this.editingId;
          }, this);

          if (index !== -1) {
            this.$set(this.items, index, Object.assign({ __id: this.editingId }, updated));
          }

          this.cancelEdit();
        },
        requestDelete: function (item) {
          var self = this;
          this.$emit("request-delete", {
            item: item,
            confirm: function () {
              self.deleteItem(item.__id);
            }
          });
        },
        deleteItem: function (id) {
          this.items = this.items.filter(function (item) {
            return item.__id !== id;
          });

          if (this.editingId === id) {
            this.cancelEdit();
          }
        },
        buildItem: function (form) {
          return {
            kode: (form.kode || "").trim(),
            judul: (form.judul || "").trim(),
            kategori: form.kategori,
            upbjj: form.upbjj,
            lokasiRak: (form.lokasiRak || "").trim(),
            harga: toNumber(form.harga),
            qty: toNumber(form.qty),
            safety: toNumber(form.safety),
            catatanHTML: (form.catatanHTML || "").trim()
          };
        },
        validateForm: function (form) {
          var errors = [];

          if (!(form.kode || "").trim()) {
            errors.push("Kode mata kuliah wajib diisi.");
          }
          if (!(form.judul || "").trim()) {
            errors.push("Judul mata kuliah wajib diisi.");
          }
          if (!form.kategori) {
            errors.push("Kategori mata kuliah wajib dipilih.");
          }
          if (!form.upbjj) {
            errors.push("UPBJJ wajib dipilih.");
          }
          if (!(form.lokasiRak || "").trim()) {
            errors.push("Lokasi rak wajib diisi.");
          }
          if (toNumber(form.harga) <= 0) {
            errors.push("Harga harus lebih dari nol.");
          }
          if (toNumber(form.qty) < 0) {
            errors.push("Jumlah stok tidak boleh negatif.");
          }
          if (toNumber(form.safety) < 0) {
            errors.push("Safety stock tidak boleh negatif.");
          }
          if (!(form.catatanHTML || "").trim()) {
            errors.push("Catatan status wajib diisi.");
          }

          return errors;
        }
      }
    });
  };
})();
