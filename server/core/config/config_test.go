// Copyright (C) 2026 Kumo inc. and its affiliates. All Rights Reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//  http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

package config

import (
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// writeTestConfig writes a scratch config file and returns its path.
func writeTestConfig(t *testing.T, content string) string {
	t.Helper()

	path := filepath.Join(t.TempDir(), "config.yaml")
	if err := os.WriteFile(path, []byte(content), 0o600); err != nil {
		t.Fatalf("write test config: %v", err)
	}

	return path
}

func TestLoad(t *testing.T) {
	path := writeTestConfig(t, `
server:
  address: ":8000"

logger:
  path: "logs"
  file: "{Y-m-d}.log"
  level: "all"
  stdout: true

database:
  default:
    type: "mysql"
    host: "127.0.0.1"
    port: "3306"
    user: "root"
    pass: "secret"
    name: "kmweb"
    charset: "utf8mb4"

auth:
  endpoint: "https://auth.kumose.cc"
  organization: "kmember"
  application: "kmemberapp"
  clientId: "abc"
  clientSecret: "s3cret"
`)

	cfg, err := Load(path)
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}

	if cfg.Server.Address != ":8000" {
		t.Errorf("server.address = %q, want %q", cfg.Server.Address, ":8000")
	}

	if cfg.Logger.Path != "logs" || !cfg.Logger.Stdout {
		t.Errorf("unexpected logger section: %+v", cfg.Logger)
	}

	db := cfg.Database.Default
	if db.Type != "mysql" || db.Host != "127.0.0.1" || db.Port != "3306" {
		t.Errorf("unexpected database.default: %+v", db)
	}
	if db.User != "root" || db.Pass != "secret" || db.Name != "kmweb" {
		t.Errorf("unexpected database.default: %+v", db)
	}

	auth := cfg.Auth
	if auth.Endpoint != "https://auth.kumose.cc" {
		t.Errorf("auth.endpoint = %q", auth.Endpoint)
	}
	if auth.Organization != "kmember" || auth.Application != "kmemberapp" {
		t.Errorf("unexpected auth: %+v", auth)
	}
	if auth.ClientId != "abc" || auth.ClientSecret != "s3cret" {
		t.Errorf("unexpected auth credentials: %+v", auth)
	}
}

func TestLoadMinimalConfig(t *testing.T) {
	path := writeTestConfig(t, `
server:
  address: ":9000"
`)

	cfg, err := Load(path)
	if err != nil {
		t.Fatalf("Load returned error: %v", err)
	}

	if cfg.Server.Address != ":9000" {
		t.Errorf("server.address = %q, want %q", cfg.Server.Address, ":9000")
	}
	if cfg.Auth.Endpoint != "" {
		t.Errorf("auth.endpoint = %q, want empty", cfg.Auth.Endpoint)
	}
}

func TestLoadMissingFile(t *testing.T) {
	path := filepath.Join(t.TempDir(), "missing.yaml")

	_, err := Load(path)
	if err == nil {
		t.Fatal("expected an error for a missing file")
	}

	if !strings.Contains(err.Error(), path) {
		t.Errorf("error should mention path %q, got: %v", path, err)
	}
}

func TestLoadInvalidYaml(t *testing.T) {
	path := writeTestConfig(t, "server:\n  address: [unclosed")

	_, err := Load(path)
	if err == nil {
		t.Fatal("expected an error for invalid yaml")
	}
}
