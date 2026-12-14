package router

import (
	"github.com/kumo-group/website/server/router/example"
	"github.com/kumo-group/website/server/router/media"
	"github.com/kumo-group/website/server/router/system"
)

var RouterGroupApp = new(RouterGroup)

type RouterGroup struct {
	System  system.RouterGroup
	Example example.RouterGroup
	Media   media.RouterGroup
}
