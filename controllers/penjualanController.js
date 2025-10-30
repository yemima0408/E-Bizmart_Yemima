const DetailTransaksi = require("../models/detailTransaksiModel");

const penjualanController = {
  getDaftarPenjualan: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = 5;
      const skip = (page - 1) * limit;
      const search = req.query.search?.trim().toLowerCase() || "";

      const allDetail = await DetailTransaksi.find({})
        .populate("id_barang")
        .populate({
          path: "id_penjualan",
          populate: {
            path: "id_user",
          },
        })
        .sort({ _id: -1 });

      const filteredDetail = allDetail.filter((dt) => {
        const namaUser = dt.id_penjualan?.id_user?.nama_user.toLowerCase() || "";
        return !search || namaUser.includes(search);
      });

      const paginatedDetail = filteredDetail.slice(skip, skip + limit);

      const penjualanMap = new Map();

      paginatedDetail.forEach((dt) => {
        const penjualanId = dt.id_penjualan._id.toString();

        if (!penjualanMap.has(penjualanId)) {
          penjualanMap.set(penjualanId, {
            ...dt.id_penjualan.toObject(),
            detail: [],
          });
        }
        penjualanMap.get(penjualanId).detail.push(dt);
      });

      const hasil = Array.from(penjualanMap.values());
      const totalPages = Math.ceil(filteredDetail.length / limit);

      res.render("riwayatPenjualan", {
        penjualan: hasil, // ✅ sudah disamakan
        currentPage: page,
        totalPages,
        search,
      });
    } catch (error) {
      console.log(error);
      res.status(500).send("Terjadi kesalahan saat memproses daftar penjualan.");
    }
  },
};

module.exports = penjualanController;
