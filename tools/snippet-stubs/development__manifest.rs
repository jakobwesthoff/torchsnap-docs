// The gadget's own names in the examples of the manifest page.

pub use std::time::Duration;

pub struct ThisGadget {
    pub retention_days: u32,
}

pub fn cleanup_expired_history(_days: u32) -> Result<(), String> {
    Ok(())
}

#[derive(Clone)]
pub enum Command {
    CleanUp,
    Sync,
}
