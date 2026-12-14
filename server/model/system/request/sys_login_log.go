package request

import (
	"github.com/kumo-group/website/server/model/common/request"
	"github.com/kumo-group/website/server/model/system"
)

type SysLoginLogSearch struct {
	system.SysLoginLog
	request.PageInfo
}
