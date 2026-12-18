package core_test

import (
    "fmt"
    core "github.com/REDISHFISH/BLUEWHALE/packages/core-go"
)

func ExampleAddressCache() {
    c := core.NewAddressCache(core.CacheConfig{Capacity: 8})
    c.Put("GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF")
    fmt.Println(c.Get("GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF"))
    // Output: true
}
