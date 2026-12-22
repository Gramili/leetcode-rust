/// Zatvoren spisak dodataka: svi su poznati ovde, na jednom mestu.
#[derive(Clone, Copy)]
pub enum Step {
    Discount,
    Coupon,
    Delivery,
}

impl Step {
    pub fn parse(name: &str) -> Option<Step> {
        match name {
            "popust" => Some(Step::Discount),
            "kupon" => Some(Step::Coupon),
            "dostava" => Some(Step::Delivery),
            _ => None,
        }
    }

    /// Jedan korak: iznos uđe, izmenjen iznos izađe.
    fn apply(self, sum: u32) -> u32 {
        match self {
            Step::Discount => sum - sum / 10,
            Step::Coupon => sum.saturating_sub(200),
            Step::Delivery => sum + 300,
        }
    }
}

/// Redosled i ponavljanje čuva sam niz, pa nema nikakvih omotača.
pub fn amount(base: u32, steps: &[Step]) -> u32 {
    steps.iter().fold(base, |sum, step| step.apply(sum))
}
