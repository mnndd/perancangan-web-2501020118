let a: number = 5; // Menyimpan nilai number
let b: string = "Hellow"; // Menyimpan nilai string
let c: boolean = true; // Menyimpan nilai boolean
let d: string[] = ["satu", "dua", "Tiga"]; // Menyimpan nilai array dr string
let e: any = 6;

let x: number = 5;
let y: number = "5";

console.log(x + y);

let jumlah: number = 10;
if (jumlah > x) {
    console.log("Benar")
} else {
    console.log("Salah")
}

for (let i: number = 1; i <= 5; i++) {
    console.log(i)
}

function pertambahan (a : number, b : number) : number {
    return a + b;
}

console.log (pertambahan(5,10));

function tampilkanNama (nama: string) : void {
    console.log(nama);
}