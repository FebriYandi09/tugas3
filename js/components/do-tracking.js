(function () {
  function cloneTracking(item) {
    return {
      doNumber: item.doNumber,
      nim: item.nim,
      nama: item.nama,
      status: item.status,
      ekspedisi: item.ekspedisi,
      tanggalKirim: item.tanggalKirim,
      paket: item.paket,
      total: Number(item.total || 0),
      perjalanan: Array.isArray(item.perjalanan) ? item.perjalanan.slice() : []
    };
  }

  function getCurrentTimestamp() {
    var now = new Date();
    var pad = function (value) {
      return String(value).padStart(2, "0");
    };

    return [
      now.getFullYear(),
      pad(now.getMonth() + 1),
      pad(now.getDate())
    ].join("-") + " " + [
      pad(now.getHours()),
      pad(now.getMinutes()),
      pad(now.getSeconds())
    ].join(":");
  }

  window.registerDoTracking = function (templates) {
    Vue.component("do-tracking", {
      template: templates.doTracking,
      props: {
        items: {
          type: Array,
          default: function () {
            return [];
          }
        }
      },
      data: function () {
        return {
          searchKeyword: "",
          selectedDoNumber: "",
          localItems: this.items.map(cloneTracking),
          progressForm: {
            keterangan: "",
            status: "Dalam Perjalanan"
          }
        };
      },
      computed: {
        filteredItems: function () {
          var keyword = (this.searchKeyword || "").trim().toLowerCase();

          if (!keyword) {
            return this.localItems;
          }

          return this.localItems.filter(function (item) {
            return item.doNumber.toLowerCase().indexOf(keyword) !== -1 ||
              item.nim.toLowerCase().indexOf(keyword) !== -1;
          });
        },
        activeItem: function () {
          var targetDo = this.selectedDoNumber;
          return this.localItems.find(function (item) {
            return item.doNumber === targetDo;
          }) || null;
        }
      },
      watch: {
        items: {
          deep: true,
          immediate: true,
          handler: function (nextItems) {
            this.localItems = nextItems.map(cloneTracking);

            if (!this.selectedDoNumber && this.localItems.length > 0) {
              this.selectedDoNumber = this.localItems[0].doNumber;
            }

            if (this.selectedDoNumber) {
              var stillExists = this.localItems.some(function (item) {
                return item.doNumber === this.selectedDoNumber;
              }, this);

              if (!stillExists) {
                this.selectedDoNumber = this.localItems.length ? this.localItems[0].doNumber : "";
              }
            }
          }
        },
        searchKeyword: function (value) {
          if (!value.trim() && this.localItems.length > 0 && !this.selectedDoNumber) {
            this.selectedDoNumber = this.localItems[0].doNumber;
          }
        }
      },
      methods: {
        submitSearch: function () {
          if (this.filteredItems.length > 0) {
            this.selectedDoNumber = this.filteredItems[0].doNumber;
          }
        },
        clearSearch: function () {
          this.searchKeyword = "";
          this.progressForm.keterangan = "";
          if (this.localItems.length > 0) {
            this.selectedDoNumber = this.localItems[0].doNumber;
          }
        },
        selectItem: function (doNumber) {
          this.selectedDoNumber = doNumber;
        },
        addProgress: function () {
          if (!this.activeItem || !this.progressForm.keterangan.trim()) {
            return;
          }

          this.activeItem.perjalanan.unshift({
            waktu: getCurrentTimestamp(),
            keterangan: this.progressForm.keterangan.trim()
          });
          this.activeItem.status = this.progressForm.status;
          this.progressForm.keterangan = "";
        }
      }
    });
  };
})();
