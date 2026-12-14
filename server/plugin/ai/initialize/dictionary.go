package initialize

import (
	"context"
	model "github.com/kumo-group/website/server/model/system"
	"github.com/kumo-group/website/server/plugin/plugin-tool/utils"
)

func Dictionary(ctx context.Context) {
	entities := []model.SysDictionary{}
	utils.RegisterDictionaries(entities...)
}
