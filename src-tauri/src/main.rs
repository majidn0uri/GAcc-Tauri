// جلوگیری از باز شدن کنسول اضافه در ویندوز هنگام انتشار
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    gacc_lib::run()
}
