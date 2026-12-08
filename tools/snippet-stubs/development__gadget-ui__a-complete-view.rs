// The names the complete-view page takes from the gadget's other files.
// The page builds `QuotesView` and `QuotesMsg` itself, and the other
// blocks of the page stand for steps of the final one.

pub use serde::{Deserialize, Serialize};

pub struct QuotesGadget;

#[derive(Clone, Serialize, Deserialize)]
pub enum QuotesMsg {
    Copy(usize),
    TogglePin(usize),
}

pub const QUOTES: &[(&str, &str)] = &[];
