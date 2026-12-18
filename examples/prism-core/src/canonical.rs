//! Canonical base32 tail validation for parity with TS/Go/Dart SDKs.

pub fn has_nonzero_trailing_bits(decoded: &[u8], encoded_len: usize) -> bool {
    if encoded_len == 0 {
        return false;
    }
    let rem = (encoded_len * 5) % 8;
    if rem == 0 {
        return false;
    }
    let mask = (1u8 << (8 - rem)) - 1;
    decoded.last().copied().unwrap_or(0) & mask != 0
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn rejects_nonzero_tail() {
        assert!(has_nonzero_trailing_bits(&[0b0000_0001], 2));
    }
}
