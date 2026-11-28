function hitung() { // Membuat fungsi hitung yang dijalankan saat diklik
    let angka1 = parseFloat(document.getElementById("angka1").value); // Mengambil nilai angka pertama dan mengubahnya menjadi tipe angka
    let angka2 = parseFloat(document.getElementById("angka2").value); // Menagambil nilai angka kedua dan mengubah menajadi tipe angka
    let operator = document.getElementById("operator").value; // Mengambil operator matematika yang dipilih pengguna

    let hasil; // Membuat variabel untuk menyimpan hasil perhitungan

    if (isNaN(angka1) || isNaN(angka2)) { // Memeriksa apakah salah satu angka belum diisi
        hasil = "Masukkan angka terlebih dahulu!";
    }
    else if (operator == "+") { // Memeriksa apakah operator yang dipilih adalah penjumlahan
        hasil = angka1 + angka2;
    }
    else if (operator == "-") { // Memeriksa apakah operator yang dipilih adalah pengurangan
        hasil = angka1 - angka2;
    }
    else if (operator == "*") { // Memeriksa apakah operator yang dipilih adalah perkalian
        hasil = angka1 * angka2;
    }
    else if (operator == "/") { // Memeriksa apakah operator yang dipilih adalah pembagian
        if (angka2 == 0) { // Jika angka bernilai nol 
            hasil = "Tidak bisa dibagi 0!";
        } else {
            hasil = angka1 / angka2;
        }
    }

    document.getElementById("hasil").innerHTML = hasil; // Menampilkan hasil perhitungan ke halaman HTML
}