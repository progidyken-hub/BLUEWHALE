# Strkey checksum

Every strkey (G, M and C address) ends with a 2-byte checksum.

## Layout

```
base32( version byte || payload || checksum )
```

| Address | Version byte | Payload |
|---|---|---|
| `G` account | `0x30` | 32-byte public key |
| `M` muxed account | `0x60` | 32-byte public key, then the 8-byte ID (big-endian) |
| `C` contract | `0x10` | 32-byte contract ID |

The checksum covers the version byte and the payload. It is stored low byte first.

## CRC-16 parameters

The checksum is CRC-16/XMODEM, also called CRC-16/CCITT with a zero seed.

| Parameter | Value |
|---|---|
| Width | 16 bits |
| Polynomial | `0x1021` |
| Initial value (seed) | `0x0000` |
| Input and output reflection | none |
| Final XOR | `0x0000` |
| Check value for ASCII `123456789` | `0x31C3` |

An implementation that starts from `0xFFFF` is CRC-16/CCITT-FALSE and produces different checksums. It is not valid here.

## Endianness

The CRC is a 16-bit value. Strkeys write the low byte first. For a CRC of `0x31C3`, the bytes appended to the payload are `C3 31`.

## Muxed ID canonicalization (SEP-0023)

The 8-byte ID of an `M` address is an unsigned 64-bit integer (`uint64`). When a muxed ID is surfaced to callers (for example as a routing ID), it MUST be serialized as a canonical base-10 string.

### Zero ID

`id = 0` is a valid, distinct routing ID. It MUST be preserved as the string `"0"` and MUST NOT be treated as `null`, `undefined`, empty, or absent. Implementations MUST NOT use truthiness checks (such as `if (routingId)` in JavaScript or `if routing_id:` in Python) to decide whether a muxed ID is present; they MUST check for `null`/`undefined` explicitly. A muxed account with `id = 0` is a different destination from a non-muxed account and from any other ID.

### Decimal serialization

- The ID MUST be formatted in base 10 with no leading zeros, except that the value zero is written as `"0"`.
- The full `uint64` range `0` through `18446744073709551615` (`2^64 - 1`) MUST be supported.
- The ID MUST NOT be parsed through or serialized via IEEE 754 double-precision numbers. Values above `2^53 - 1` (`9007199254740991`) lose precision as doubles; for example `9007199254740993` (`2^53 + 1`) rounds to `9007199254740992`. Use 64-bit integers or big integers instead.

### Required edge cases

| ID (decimal) | Note | Canonical string |
|---|---|---|
| `0` | Zero ID, must be preserved | `"0"` |
| `9007199254740993` | `2^53 + 1`, unsafe as a double | `"9007199254740993"` |
| `18446744073709551615` | `2^64 - 1`, maximum uint64 | `"18446744073709551615"` |

## Vectors

`spec/vectors/crc16-vectors.json` lists 15 inputs with the CRC and its little-endian bytes. It includes the empty input, single-byte inputs with the high bit set and clear, all-zero and all-`0xFF` inputs, and the `123456789` check value.

`spec/vectors/canonical-muxed.json` covers canonical muxed IDs, including `id = 0` and the large-ID precision cases above. `spec/vectors/extract_routing.json` covers routing extraction, including `muxedId = 0` and `MEMO_ID = "0"` resolving to `routingId: "0"`.

The vector files are data only. No package test suite reads them yet.
