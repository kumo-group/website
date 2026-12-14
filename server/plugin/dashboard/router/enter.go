package router

import "github.com/kumo-group/website/server/plugin/dashboard/api"

var (
	Router       = new(router)
	dashboardAPI = api.Api.Dashboard
)

type router struct {
	Dashboard dashboardRouter
}
