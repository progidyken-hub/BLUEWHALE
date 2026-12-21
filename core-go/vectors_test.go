package core

import (
	"encoding/json"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

type nonDestinationStrKeyVector struct {
	Name               string `json:"name"`
	Prefix             string `json:"prefix"`
	StrKey             string `json:"strKey"`
	ExpectedError      string `json:"expectedError"`
	ExtractRoutingFail bool   `json:"extractRoutingFails"`
	MustNotReflect     bool   `json:"mustNotReflectInput"`
}

type nonDestinationStrKeyVectors struct {
	Vectors []nonDestinationStrKeyVector `json:"vectors"`
}

func loadNonDestinationStrKeyVectors(t *testing.T) []nonDestinationStrKeyVector {
	t.Helper()
	path := filepath.Join("..", "spec", "vectors", "non-destination-strkeys.json")
	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatalf("failed to read %s: %v", path, err)
	}
	var file nonDestinationStrKeyVectors
	if err := json.Unmarshal(data, &file); err != nil {
		t.Fatalf("failed to parse %s: %v", path, err)
	}
	if len(file.Vectors) == 0 {
		t.Fatalf("no vectors found in %s", path)
	}
	return file.Vectors
}

func TestNonDestinationStrKeysRejected(t *testing.T) {
	vectors := loadNonDestinationStrKeyVectors(t)
	for _, v := range vectors {
		v := v
		t.Run(v.Name, func(t *testing.T) {
			_, err := DecodeStrKey(v.StrKey)
			if err == nil {
				t.Fatalf("expected DecodeStrKey to fail for prefix %q, got nil", v.Prefix)
			}
			if !strings.Contains(err.Error(), v.ExpectedError) {
				t.Fatalf("expected error containing %q, got %q", v.ExpectedError, err.Error())
			}
			if v.MustNotReflect && strings.Contains(err.Error(), v.StrKey) {
				t.Fatalf("error message must not reflect secret seed verbatim: %q", err.Error())
			}

			if v.ExtractRoutingFail {
				_, rerr := ExtractRouting(v.StrKey)
				if rerr == nil {
					t.Fatalf("expected ExtractRouting to fail for prefix %q, got nil", v.Prefix)
				}
				if v.MustNotReflect && strings.Contains(rerr.Error(), v.StrKey) {
					t.Fatalf("ExtractRouting error must not reflect secret seed verbatim: %q", rerr.Error())
				}
			}
		})
	}
}
