package request

import (
	"github.com/kumo-group/website/server/model/common/request"
	"github.com/kumo-group/website/server/model/system"
)

type SysApiTokenSearch struct {
	system.SysApiToken
	request.PageInfo
	Status *bool `json:"status" form:"status"`
}
