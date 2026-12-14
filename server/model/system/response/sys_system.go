package response

import "github.com/kumo-group/website/server/config"

type SysConfigResponse struct {
	Config config.Server `json:"config"`
}
