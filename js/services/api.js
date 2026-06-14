(function () {
  function fetchJson(url) {
    return fetch(url).then(function (response) {
      if (!response.ok) {
        throw new Error("Gagal memuat data JSON.");
      }
      return response.json();
    });
  }

  function fetchTemplate(url) {
    return fetch(url).then(function (response) {
      if (!response.ok) {
        throw new Error("Gagal memuat template: " + url);
      }
      return response.text();
    });
  }

  function normalizeTracking(trackingItems) {
    return (trackingItems || []).map(function (entry) {
      var doNumber = Object.keys(entry)[0];
      var detail = entry[doNumber] || {};

      return {
        doNumber: doNumber,
        nim: detail.nim || "",
        nama: detail.nama || "",
        status: detail.status || "Diproses",
        ekspedisi: detail.ekspedisi || "",
        tanggalKirim: detail.tanggalKirim || "",
        paket: detail.paket || "",
        total: Number(detail.total || 0),
        perjalanan: Array.isArray(detail.perjalanan) ? detail.perjalanan.slice() : []
      };
    });
  }

  function formatSequence(value, length) {
    return String(value).padStart(length, "0");
  }

  window.ApiService = {
    fetchData: function () {
      return fetchJson("./data/dataBahanAjar.json").then(function (payload) {
        return {
          upbjjList: payload.upbjjList || [],
          kategoriList: payload.kategoriList || [],
          pengirimanList: payload.pengirimanList || [],
          paket: payload.paket || [],
          stok: Array.isArray(payload.stok) ? payload.stok.slice() : [],
          tracking: normalizeTracking(payload.tracking)
        };
      });
    },

    fetchTemplates: function (templateMap) {
      var templateNames = Object.keys(templateMap);
      var loaders = templateNames.map(function (name) {
        return fetchTemplate(templateMap[name]).then(function (content) {
          return {
            name: name,
            content: content
          };
        });
      });

      return Promise.all(loaders).then(function (results) {
        return results.reduce(function (acc, item) {
          acc[item.name] = item.content;
          return acc;
        }, {});
      });
    },

    getNextDoNumber: function (trackingItems) {
      var currentYear = new Date().getFullYear();
      var prefix = "DO" + currentYear + "-";
      var nextSequence = 1;

      (trackingItems || []).forEach(function (item) {
        if (item.doNumber && item.doNumber.indexOf(prefix) === 0) {
          var rawNumber = parseInt(item.doNumber.replace(prefix, ""), 10);
          if (!isNaN(rawNumber) && rawNumber >= nextSequence) {
            nextSequence = rawNumber + 1;
          }
        }
      });

      return prefix + formatSequence(nextSequence, 3);
    }
  };
})();
