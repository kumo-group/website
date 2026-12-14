package initialize

import (
	"context"

	"github.com/kumo-group/website/server/global"
	"github.com/kumo-group/website/server/plugin/notify/model"
	"github.com/kumo-group/website/server/plugin/notify/service"
	"github.com/kumo-group/website/server/utils/logger"
)

func Gorm(ctx context.Context) {
	if err := global.GVA_DB.WithContext(ctx).AutoMigrate(model.AllModels()...); err != nil {
		logger.WithCtx(ctx).Mod("notify").Err(err).Error("注册通知中心数据表失败")
		return
	}
	if err := service.EnsureConfig(ctx); err != nil {
		logger.WithCtx(ctx).Mod("notify").Err(err).Error("初始化通知中心运行配置失败")
	}
	SeedTemplates(ctx)
}
