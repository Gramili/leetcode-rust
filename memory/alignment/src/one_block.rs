use std::alloc::Layout;

/// Jedan blok: bajt za vrstu, pa n brojeva. Koliko i odakle?
pub fn run(n: usize) -> String {
    let kind = Layout::new::<u8>();
    // Dužina se zna tek dok program radi, pa zbir može i da ne staje.
    let Ok(nums) = Layout::array::<u32>(n) else {
        return String::from("prevelik blok");
    };
    let Ok((block, at)) = kind.extend(nums) else {
        return String::from("prevelik blok");
    };
    format!("{} {} {at}", block.size(), block.align())
}
