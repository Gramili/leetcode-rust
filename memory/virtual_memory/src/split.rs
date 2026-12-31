const PAGE: usize = 4096;

/// Jedna stranica: 1024 broja, na adresi deljivoj sa 4096.
#[derive(Clone)]
#[repr(align(4096))]
pub struct Page(pub [u32; 1024]);

/// Na kojoj je stranici, i gde na njoj, bajt broj 4000 · n.
pub fn run(n: usize) -> String {
    let pages = vec![Page([0; 1024]); 4];
    let first = pages.as_ptr().addr();
    let at = first + 4000 * n;
    // Isto deljenje radi i procesor, za svaku adresu.
    let page = at / PAGE - first / PAGE;
    let offset = at % PAGE;
    format!("{page} {offset}")
}
