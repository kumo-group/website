package request

import (
	"github.com/kumo-group/website/server/model/common/request"
	"github.com/kumo-group/website/server/model/system"
)

type SysOperationRecordSearch struct {
	system.SysOperationRecord
	request.PageInfo
}
