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
 * 投票主题对象 vote_topics
 * 
 * @author neuedu
 * @date 2025-10-20
 */
@ApiModel("投票主题")
public class VoteTopics extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** $column.columnComment */
    @ApiModelProperty("${comment}")
    private Long id;

    /** 投票主题标题 */
    @ApiModelProperty("投票主题标题")
    @Excel(name = "投票主题标题")
    private String title;

    /** 投票描述 */
    @ApiModelProperty("投票描述")
    @Excel(name = "投票描述")
    private String description;

    /** 开始时间 */
    @ApiModelProperty(value="开始时间",example = "2021-09-10")
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "开始时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date startTime;

    /** 结束时间 */
    @ApiModelProperty(value="结束时间",example = "2021-09-10")
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "结束时间", width = 30, dateFormat = "yyyy-MM-dd")
    private Date endTime;

    /** 状态：1-进行中 2-已结束 3-未开始 */
    @ApiModelProperty("状态：1-进行中 2-已结束 3-未开始")
    @Excel(name = "状态：1-进行中 2-已结束 3-未开始")
    private Long status;

    /** 最多可选数量 */
    @ApiModelProperty("最多可选数量")
    @Excel(name = "最多可选数量")
    private Long maxChoices;

    /** 是否匿名投票 */
    @ApiModelProperty("是否匿名投票")
    @Excel(name = "是否匿名投票")
    private Long isAnonymous;

    /** 总投票数 */
    @ApiModelProperty("总投票数")
    @Excel(name = "总投票数")
    private Long totalVotes;

    /** 创建人 */
    @ApiModelProperty("创建人")
    @Excel(name = "创建人")
    private String createdBy;

    /** $column.columnComment */
    @ApiModelProperty(value="创建人",example = "2021-09-10")
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "创建人", width = 30, dateFormat = "yyyy-MM-dd")
    private Date createdAt;

    /** $column.columnComment */
    @ApiModelProperty(value="创建人",example = "2021-09-10")
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "创建人", width = 30, dateFormat = "yyyy-MM-dd")
    private Date updatedAt;

    public void setId(Long id) 
    {
        this.id = id;
    }

    public Long getId() 
    {
        return id;
    }
    public void setTitle(String title) 
    {
        this.title = title;
    }

    public String getTitle() 
    {
        return title;
    }
    public void setDescription(String description) 
    {
        this.description = description;
    }

    public String getDescription() 
    {
        return description;
    }
    public void setStartTime(Date startTime) 
    {
        this.startTime = startTime;
    }

    public Date getStartTime() 
    {
        return startTime;
    }
    public void setEndTime(Date endTime) 
    {
        this.endTime = endTime;
    }

    public Date getEndTime() 
    {
        return endTime;
    }
    public void setStatus(Long status) 
    {
        this.status = status;
    }

    public Long getStatus() 
    {
        return status;
    }
    public void setMaxChoices(Long maxChoices) 
    {
        this.maxChoices = maxChoices;
    }

    public Long getMaxChoices() 
    {
        return maxChoices;
    }
    public void setIsAnonymous(Long isAnonymous) 
    {
        this.isAnonymous = isAnonymous;
    }

    public Long getIsAnonymous() 
    {
        return isAnonymous;
    }
    public void setTotalVotes(Long totalVotes) 
    {
        this.totalVotes = totalVotes;
    }

    public Long getTotalVotes() 
    {
        return totalVotes;
    }
    public void setCreatedBy(String createdBy) 
    {
        this.createdBy = createdBy;
    }

    public String getCreatedBy() 
    {
        return createdBy;
    }
    public void setCreatedAt(Date createdAt) 
    {
        this.createdAt = createdAt;
    }

    public Date getCreatedAt() 
    {
        return createdAt;
    }
    public void setUpdatedAt(Date updatedAt) 
    {
        this.updatedAt = updatedAt;
    }

    public Date getUpdatedAt() 
    {
        return updatedAt;
    }

    @Override
    public String toString() {
        return new ToStringBuilder(this,ToStringStyle.MULTI_LINE_STYLE)
            .append("id", getId())
            .append("title", getTitle())
            .append("description", getDescription())
            .append("startTime", getStartTime())
            .append("endTime", getEndTime())
            .append("status", getStatus())
            .append("maxChoices", getMaxChoices())
            .append("isAnonymous", getIsAnonymous())
            .append("totalVotes", getTotalVotes())
            .append("createdBy", getCreatedBy())
            .append("createdAt", getCreatedAt())
            .append("updatedAt", getUpdatedAt())
            .toString();
    }
}
