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

// Package config parses manifest/config/config.yaml with viper.
// The whole file is owned by this package; no framework convention.
package config

import (
	"fmt"

	"github.com/spf13/viper"
)

// DefaultPath is the config file path relative to the server working
// directory.
const DefaultPath = "manifest/config/config.yaml"

// Config is the parsed result of manifest/config/config.yaml.
type Config struct {
	Server   Server   `mapstructure:"server" yaml:"server"`
	Logger   Logger   `mapstructure:"logger" yaml:"logger"`
	Database Database `mapstructure:"database" yaml:"database"`
	Auth     Auth     `mapstructure:"auth" yaml:"auth"`
}

// Server is the HTTP listen configuration.
type Server struct {
	// Address is the listen address, e.g. ":8000".
	Address string `mapstructure:"address" yaml:"address"`
}

// Logger is the log output configuration.
type Logger struct {
	Path   string `mapstructure:"path" yaml:"path"`
	File   string `mapstructure:"file" yaml:"file"`
	Level  string `mapstructure:"level" yaml:"level"`
	Stdout bool   `mapstructure:"stdout" yaml:"stdout"`
}

// Database holds connection info.
type Database struct {
	Default DatabaseDefault `mapstructure:"default" yaml:"default"`
}

// DatabaseDefault is a single connection.
type DatabaseDefault struct {
	Type    string `mapstructure:"type" yaml:"type"`
	Host    string `mapstructure:"host" yaml:"host"`
	Port    string `mapstructure:"port" yaml:"port"`
	User    string `mapstructure:"user" yaml:"user"`
	Pass    string `mapstructure:"pass" yaml:"pass"`
	Name    string `mapstructure:"name" yaml:"name"`
	Charset string `mapstructure:"charset" yaml:"charset"`
}

// Auth is the Casdoor access configuration.
type Auth struct {
	// Endpoint is the Casdoor base URL, e.g. https://auth.kumose.cc.
	Endpoint string `mapstructure:"endpoint" yaml:"endpoint"`
	// Organization is the Casdoor organization, e.g. kmember.
	Organization string `mapstructure:"organization" yaml:"organization"`
	// Application is the Casdoor application, e.g. kmemberapp.
	Application string `mapstructure:"application" yaml:"application"`
	// ClientId is the OAuth client id of the application.
	ClientId string `mapstructure:"clientId" yaml:"clientId"`
	// ClientSecret is the OAuth client secret. It stays in Go only and
	// must never appear in any API response to the frontend.
	ClientSecret string `mapstructure:"clientSecret" yaml:"clientSecret"`
}

// Load reads and parses the YAML config file at path.
func Load(path string) (*Config, error) {
	v := viper.New()
	v.SetConfigFile(path)

	if err := v.ReadInConfig(); err != nil {
		return nil, fmt.Errorf("read config %s: %w", path, err)
	}

	cfg := &Config{}
	if err := v.Unmarshal(cfg); err != nil {
		return nil, fmt.Errorf("parse config %s: %w", path, err)
	}

	return cfg, nil
}
