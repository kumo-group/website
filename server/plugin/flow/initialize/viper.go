package initialize

import (
	"fmt"

	"github.com/kumo-group/website/server/global"
	"github.com/kumo-group/website/server/plugin/flow/plugin"
	"github.com/pkg/errors"
	"go.uber.org/zap"
)

func Viper() {
	if global.GVA_VP == nil {
		return
	}
	if err := global.GVA_VP.UnmarshalKey("flow", &plugin.Config); err != nil {
		zap.L().Error(fmt.Sprintf("%+v", errors.Wrap(err, "初始化 flow 配置失败")))
	}
}
