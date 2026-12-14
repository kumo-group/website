package initialize

import (
	_ "github.com/kumo-group/website/server/source/media"
	_ "github.com/kumo-group/website/server/source/system"
)

func init() {
	// do nothing,only import source package so that inits can be registered
}
