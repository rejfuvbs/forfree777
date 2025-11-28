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
import com.neu.common.core.domain.entity.VoteOptions;
import com.neu.system.service.IVoteOptionsService;
import com.neu.common.utils.poi.ExcelUtil;
import com.neu.common.core.page.TableDataInfo;

/**
 * 投票选项Controller
 * 
 * @author neuedu
 * @date 2025-10-20
 */
@Api(tags = {"投票选项"})
@RestController
@RequestMapping("voteoptions/options")
public class VoteOptionsController extends BaseController
{
    @Autowired
    private IVoteOptionsService voteOptionsService;

    /**
     * 查询投票选项列表
     */
    @GetMapping("/list")
    @ApiOperation("查询投票选项列表")
    @DynamicResponseParameters(properties = {
	        @DynamicParameter(name = "total", value = "总记录数"),
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "rows", value = "返回业务数据（数组类型）", dataTypeClass = VoteOptions.class),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    public TableDataInfo list(VoteOptions voteOptions)
    {
        startPage();
        List<VoteOptions> list = voteOptionsService.selectVoteOptionsList(voteOptions);
        return getDataTable(list);
    }

    /**
     * 导出投票选项列表
     */
    @ApiOperation("导出投票选项列表")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "msg", value = "文件名")
    })
    @PreAuthorize("@ss.hasPermi('voteoptions:options:export')")
    @Log(title = "投票选项", businessType = BusinessType.EXPORT)
    @GetMapping("/export")
    public AjaxResult export(VoteOptions voteOptions)
    {
        List<VoteOptions> list = voteOptionsService.selectVoteOptionsList(voteOptions);
        ExcelUtil<VoteOptions> util = new ExcelUtil<VoteOptions>(VoteOptions.class);
        return util.exportExcel(list, "options");
    }

    /**
     * 获取投票选项详细信息
     */
    @ApiOperation("获取投票选项详细信息")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "data", value = "返回业务数据", dataTypeClass = VoteOptions.class),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    @GetMapping(value = "/{id}")
    public AjaxResult getInfo(@PathVariable("id") Long id)
    {
        return AjaxResult.success(voteOptionsService.selectVoteOptionsById(id));
    }

    /**
     * 新增投票选项
     */
    @ApiOperation("新增投票选项")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    @PreAuthorize("@ss.hasPermi('voteoptions:options:add')")
    @Log(title = "投票选项", businessType = BusinessType.INSERT)
    @PostMapping
    public AjaxResult add(@RequestBody VoteOptions voteOptions)
    {
        return toAjax(voteOptionsService.insertVoteOptions(voteOptions));
    }

    /**
     * 修改投票选项
     */
    @ApiOperation("修改投票选项")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    @PreAuthorize("@ss.hasPermi('voteoptions:options:edit')")
    @Log(title = "投票选项", businessType = BusinessType.UPDATE)
    @PutMapping
    public AjaxResult edit(@RequestBody VoteOptions voteOptions)
    {
        return toAjax(voteOptionsService.updateVoteOptions(voteOptions));
    }

    /**
     * 删除投票选项
     */
    @ApiOperation("删除投票选项")
    @DynamicResponseParameters(properties = {
            @DynamicParameter(name = "code", value = "状态码，200正确，其他错误"),
            @DynamicParameter(name = "msg", value = "返回消息内容")
    })
    @PreAuthorize("@ss.hasPermi('voteoptions:options:remove')")
    @Log(title = "投票选项", businessType = BusinessType.DELETE)
	@DeleteMapping("/{ids}")
    public AjaxResult remove(@PathVariable Long[] ids)
    {
        return toAjax(voteOptionsService.deleteVoteOptionsByIds(ids));
    }
}
