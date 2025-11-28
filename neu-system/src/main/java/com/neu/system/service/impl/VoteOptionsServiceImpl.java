package com.neu.system.service.impl;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.neu.system.mapper.VoteOptionsMapper;
import com.neu.common.core.domain.entity.VoteOptions;
import com.neu.system.service.IVoteOptionsService;

/**
 * 投票选项Service业务层处理
 * 
 * @author neuedu
 * @date 2025-10-20
 */
@Service
public class VoteOptionsServiceImpl implements IVoteOptionsService 
{
    @Autowired
    private VoteOptionsMapper voteOptionsMapper;

    /**
     * 查询投票选项
     * 
     * @param id 投票选项ID
     * @return 投票选项
     */
    @Override
    public VoteOptions selectVoteOptionsById(Long id)
    {
        return voteOptionsMapper.selectVoteOptionsById(id);
    }

    /**
     * 查询投票选项列表
     * 
     * @param voteOptions 投票选项
     * @return 投票选项
     */
    @Override
    public List<VoteOptions> selectVoteOptionsList(VoteOptions voteOptions)
    {
        return voteOptionsMapper.selectVoteOptionsList(voteOptions);
    }

    /**
     * 新增投票选项
     * 
     * @param voteOptions 投票选项
     * @return 结果
     */
    @Override
    public int insertVoteOptions(VoteOptions voteOptions)
    {
        return voteOptionsMapper.insertVoteOptions(voteOptions);
    }

    /**
     * 修改投票选项
     * 
     * @param voteOptions 投票选项
     * @return 结果
     */
    @Override
    public int updateVoteOptions(VoteOptions voteOptions)
    {
        return voteOptionsMapper.updateVoteOptions(voteOptions);
    }

    /**
     * 批量删除投票选项
     * 
     * @param ids 需要删除的投票选项ID
     * @return 结果
     */
    @Override
    public int deleteVoteOptionsByIds(Long[] ids)
    {
        return voteOptionsMapper.deleteVoteOptionsByIds(ids);
    }

    /**
     * 删除投票选项信息
     * 
     * @param id 投票选项ID
     * @return 结果
     */
    @Override
    public int deleteVoteOptionsById(Long id)
    {
        return voteOptionsMapper.deleteVoteOptionsById(id);
    }
}
