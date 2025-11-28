package com.neu.web.controller.system;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.github.xiaoymin.knife4j.annotations.DynamicParameter;
import com.github.xiaoymin.knife4j.annotations.DynamicResponseParameters;
import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import com.neu.common.annotation.Log;
import com.neu.common.core.controller.BaseController;
import com.neu.common.core.domain.AjaxResult;
import com.neu.common.enums.BusinessType;
import com.neu.common.core.domain.entity.VoteTopics;
import com.neu.system.service.IVoteTopicsService;
import com.neu.common.utils.poi.ExcelUtil;
import com.neu.common.core.page.TableDataInfo;

/**
 * 投票主题Controller
 * 
 * @author neuedu
 * @date 2025-10-20
 */
@Api(tags = {"投票主题"})
@RestController
@RequestMapping("votetopics/topics")
public class VoteTopicsController extends BaseController
{
    @Autowired
    private IVoteTopicsService voteTopicsService;

    /**
     * 查询投票主题列表
     */
    @GetMapping("/list")
    @ApiOperation("查询投票主题列表")
    @DynamicResponseParameters(properties = {
	        @DynamicParameter(name = "total", value = "总记录数"),
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "rows", value = "返回业务数据（数组类型）", dataTypeClass = VoteTopics.class),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    public TableDataInfo list(VoteTopics voteTopics)
    {
        startPage();
        List<VoteTopics> list = voteTopicsService.selectVoteTopicsList(voteTopics);
        return getDataTable(list);
    }

    /**
     * 导出投票主题列表
     */
    @ApiOperation("导出投票主题列表")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "msg", value = "文件名")
    })
    @PreAuthorize("@ss.hasPermi('votetopics:topics:export')")
    @Log(title = "投票主题", businessType = BusinessType.EXPORT)
    @GetMapping("/export")
    public AjaxResult export(VoteTopics voteTopics)
    {
        List<VoteTopics> list = voteTopicsService.selectVoteTopicsList(voteTopics);
        ExcelUtil<VoteTopics> util = new ExcelUtil<VoteTopics>(VoteTopics.class);
        return util.exportExcel(list, "topics");
    }

    /**
     * 获取投票主题详细信息
     */
    @ApiOperation("获取投票主题详细信息")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "data", value = "返回业务数据", dataTypeClass = VoteTopics.class),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    @GetMapping(value = "/{id}")
    public AjaxResult getInfo(@PathVariable("id") Long id)
    {
        return AjaxResult.success(voteTopicsService.selectVoteTopicsById(id));
    }

    /**
     * 新增投票主题
     */
    @ApiOperation("新增投票主题")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    @PreAuthorize("@ss.hasPermi('votetopics:topics:add')")
    @Log(title = "投票主题", businessType = BusinessType.INSERT)
    @PostMapping
    public AjaxResult add(@RequestBody VoteTopics voteTopics)
    {
        return toAjax(voteTopicsService.insertVoteTopics(voteTopics));
    }

    /**
     * 修改投票主题
     */
    @ApiOperation("修改投票主题")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    @PreAuthorize("@ss.hasPermi('votetopics:topics:edit')")
    @Log(title = "投票主题", businessType = BusinessType.UPDATE)
    @PutMapping
    public AjaxResult edit(@RequestBody VoteTopics voteTopics)
    {
        return toAjax(voteTopicsService.updateVoteTopics(voteTopics));
    }

    /**
     * 删除投票主题
     */
    @ApiOperation("删除投票主题")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    @PreAuthorize("@ss.hasPermi('votetopics:topics:remove')")
    @Log(title = "投票主题", businessType = BusinessType.DELETE)
	@DeleteMapping("/{ids}")
    public AjaxResult remove(@PathVariable Long[] ids)
    {
        return toAjax(voteTopicsService.deleteVoteTopicsByIds(ids));
    }
}
