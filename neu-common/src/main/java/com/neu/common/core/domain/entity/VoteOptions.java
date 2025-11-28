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
 * 投票选项对象 vote_options
 * 
 * @author neuedu
 * @date 2025-10-20
 */
@ApiModel("投票选项")
public class VoteOptions extends BaseEntity
{
    private static final long serialVersionUID = 1L;

    /** $column.columnComment */
    @ApiModelProperty("${comment}")
    private Long id;

    /** 投票主题ID */
    @ApiModelProperty("投票主题ID")
    @Excel(name = "投票主题ID")
    private Long topicId;

    /** 选项内容 */
    @ApiModelProperty("选项内容")
    @Excel(name = "选项内容")
    private String optionText;

    /** 选项图片 */
    @ApiModelProperty("选项图片")
    @Excel(name = "选项图片")
    private String optionImage;

    /** 排序 */
    @ApiModelProperty("排序")
    @Excel(name = "排序")
    private Long sortOrder;

    /** 得票数 */
    @ApiModelProperty("得票数")
    @Excel(name = "得票数")
    private Long voteCount;

    /** 图表颜色 */
    @ApiModelProperty("图表颜色")
    @Excel(name = "图表颜色")
    private String color;

    /** $column.columnComment */
    @ApiModelProperty(value="图表颜色",example = "2021-09-10")
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "图表颜色", width = 30, dateFormat = "yyyy-MM-dd")
    private Date createdAt;

    /** $column.columnComment */
    @ApiModelProperty(value="图表颜色",example = "2021-09-10")
    @JsonFormat(pattern = "yyyy-MM-dd")
    @Excel(name = "图表颜色", width = 30, dateFormat = "yyyy-MM-dd")
    private Date updatedAt;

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
    public void setOptionText(String optionText) 
    {
        this.optionText = optionText;
    }

    public String getOptionText() 
    {
        return optionText;
    }
    public void setOptionImage(String optionImage) 
    {
        this.optionImage = optionImage;
    }

    public String getOptionImage() 
    {
        return optionImage;
    }
    public void setSortOrder(Long sortOrder) 
    {
        this.sortOrder = sortOrder;
    }

    public Long getSortOrder() 
    {
        return sortOrder;
    }
    public void setVoteCount(Long voteCount) 
    {
        this.voteCount = voteCount;
    }

    public Long getVoteCount() 
    {
        return voteCount;
    }
    public void setColor(String color) 
    {
        this.color = color;
    }

    public String getColor() 
    {
        return color;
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
            .append("topicId", getTopicId())
            .append("optionText", getOptionText())
            .append("optionImage", getOptionImage())
            .append("sortOrder", getSortOrder())
            .append("voteCount", getVoteCount())
            .append("color", getColor())
            .append("createdAt", getCreatedAt())
            .append("updatedAt", getUpdatedAt())
            .toString();
    }
}
