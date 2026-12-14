package service

import (
	"github.com/kumo-group/website/server/service/example"
	"github.com/kumo-group/website/server/service/media"
	"github.com/kumo-group/website/server/service/system"
)

var ServiceGroupApp = new(ServiceGroup)

type ServiceGroup struct {
	SystemServiceGroup  system.ServiceGroup
	ExampleServiceGroup example.ServiceGroup
	MediaServiceGroup   media.ServiceGroup
}
