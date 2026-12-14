package response

import "github.com/kumo-group/website/server/model/media"

type FileUploadAndDownloadResponse struct {
	File media.FileUploadAndDownload `json:"file"`
}
