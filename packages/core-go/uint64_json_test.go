package core

import (
    "encoding/json"
    "math"
    "testing"
)

func TestUint64StringRoundTrip(t *testing.T) {
    for _, v := range []uint64{0, 1, math.MaxInt64, math.MaxInt64 + 1, math.MaxUint64} {
        raw, err := json.Marshal(map[string]string{"id": uint64ToString(v)})
        if err != nil {
            t.Fatal(err)
        }
        var out map[string]string
        if err := json.Unmarshal(raw, &out); err != nil {
            t.Fatal(err)
        }
        if out["id"] != uint64ToString(v) {
            t.Fatalf("round trip changed %d", v)
        }
    }
}

func uint64ToString(v uint64) string {
    if v == 0 { return "0" }
    var b [20]byte
    i := len(b)
    for v > 0 {
        i--
        b[i] = byte('0' + v%10)
        v /= 10
    }
    return string(b[i:])
}
