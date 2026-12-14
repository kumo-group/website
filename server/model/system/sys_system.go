package system

import (
	"github.com/kumo-group/website/server/config"
)

// 配置文件结构体
type System struct {
	Config config.Server `json:"config"`
}
