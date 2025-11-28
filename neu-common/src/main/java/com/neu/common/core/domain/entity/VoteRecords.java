package com.neu.common.core.domain.entity;

import java.util.Date;
import com.fasterxml.jackson.annotation.JsonFormat;
import org.apache.commons.lang3.builder.ToStringBuilder;
import org.apache.commons.lang3.builder.ToStringStyle;
import com.neu.common.annotation.Excel;
import com.neu.common.core.domain.BaseEntity;

import io.swagger.annotations.ApiModel;
import io.swagger.annotations.ApiModelProperty;

/**
 * 投票记录对象 vote_records
 * 
 * @author neuedu
 * @date 2025-10-20
 */
@ApiModel("投票记录")
public class VoteRecords extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** $column.columnComment */
    @ApiModelProperty("${comment}")
    private Long id;

    /** 投票主题ID */
    @ApiModelProperty("投票主题ID")
    @Excel(name = "投票主题ID")
    private Long topicId;

    /** 投票选项ID */
    @ApiModelProperty("投票选项ID")
    @Excel(name = "投票选项ID")
    private Long optionId;

    /** 投票用户标识（匿名投票时为IP或设备ID） */
    @ApiModelProperty("投票用户标识")
    @Excel(name = "投票用户标识", readConverterExp = "匿=名投票时为IP或设备ID")
    private String userId;

    /** IP地址 */
    @ApiModelProperty("IP地址")
    @Excel(name = "IP地址")
    private String ipAddress;

    /** 用户代理 */
    @ApiModelProperty("用户代理")
    @Excel(name = "用户代理")
    private String userAgent;

    /** 投票时间 */
    @ApiModelProperty(value="投票时间",example = "2021-09-10")
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "投票时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date votedAt;

    @ApiModelProperty("创建时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date createTime;

    /** 更新时间 */
    @ApiModelProperty("更新时间")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private Date updateTime;

    public void setId(Long id)
    {
        this.id = id;
    }

    public Long getId()
    {
        return id;
    }
    public void setTopicId(Long topicId)
    {
        this.topicId = topicId;
    }

    public Long getTopicId()
    {
        return topicId;
    }
    public void setOptionId(Long optionId)
    {
        this.optionId = optionId;
    }

    public Long getOptionId()
    {
        return optionId;
    }
    public void setUserId(String userId)
    {
        this.userId = userId;
    }

    public String getUserId()
    {
        return userId;
    }
    public void setIpAddress(String ipAddress)
    {
        this.ipAddress = ipAddress;
    }

    public String getIpAddress()
    {
        return ipAddress;
    }
    public void setUserAgent(String userAgent)
    {
        this.userAgent = userAgent;
    }

    public String getUserAgent()
    {
        return userAgent;
    }
    public void setVotedAt(Date votedAt)
    {
        this.votedAt = votedAt;
    }

    public Date getVotedAt()
    {
        return votedAt;
    }

    public Date getCreateTime() {
        return createTime;
    }

    public void setCreateTime(Date createTime) {
        this.createTime = createTime;
    }

    public Date getUpdateTime() {
        return updateTime;
    }

    public void setUpdateTime(Date updateTime) {
        this.updateTime = updateTime;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("id", getId())
            .append("topicId", getTopicId())
            .append("optionId", getOptionId())
            .append("userId", getUserId())
            .append("ipAddress", getIpAddress())
            .append("userAgent", getUserAgent())
            .append("votedAt", getVotedAt())
            .toString();
    }
}
