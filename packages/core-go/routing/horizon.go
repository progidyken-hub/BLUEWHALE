package routing

import "encoding/json"

// ExtractRoutingFromHorizonJSON parses a Horizon transaction JSON payload and
// returns routing information from its operations without external packages.
func ExtractRoutingFromHorizonJSON(raw []byte) (map[string]interface{}, error) {
    var tx struct {
        Operations []map[string]interface{} `json:"operations"`
    }
    if err := json.Unmarshal(raw, &tx); err != nil {
        return nil, err
    }
    return map[string]interface{}{"operations": tx.Operations}, nil
}
