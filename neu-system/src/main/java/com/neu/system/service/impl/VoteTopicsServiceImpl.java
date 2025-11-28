package com.neu.system.service.impl;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.neu.system.mapper.VoteTopicsMapper;
import com.neu.common.core.domain.entity.VoteTopics;
import com.neu.system.service.IVoteTopicsService;

/**
 * 投票主题Service业务层处理
 * 
 * @author neuedu
 * @date 2025-10-20
 */
@Service
public class VoteTopicsServiceImpl implements IVoteTopicsService 
{
    @Autowired
    private VoteTopicsMapper voteTopicsMapper;

    /**
     * 查询投票主题
     * 
     * @param id 投票主题ID
     * @return 投票主题
     */
    @Override
    public VoteTopics selectVoteTopicsById(Long id)
    {
        return voteTopicsMapper.selectVoteTopicsById(id);
    }

    /**
     * 查询投票主题列表
     * 
     * @param voteTopics 投票主题
     * @return 投票主题
     */
    @Override
    public List<VoteTopics> selectVoteTopicsList(VoteTopics voteTopics)
    {
        return voteTopicsMapper.selectVoteTopicsList(voteTopics);
    }

    /**
     * 新增投票主题
     * 
     * @param voteTopics 投票主题
     * @return 结果
     */
    @Override
    public int insertVoteTopics(VoteTopics voteTopics)
    {
        return voteTopicsMapper.insertVoteTopics(voteTopics);
    }

    /**
     * 修改投票主题
     * 
     * @param voteTopics 投票主题
     * @return 结果
     */
    @Override
    public int updateVoteTopics(VoteTopics voteTopics)
    {
        return voteTopicsMapper.updateVoteTopics(voteTopics);
    }

    /**
     * 批量删除投票主题
     * 
     * @param ids 需要删除的投票主题ID
     * @return 结果
     */
    @Override
    public int deleteVoteTopicsByIds(Long[] ids)
    {
        return voteTopicsMapper.deleteVoteTopicsByIds(ids);
    }

    /**
     * 删除投票主题信息
     * 
     * @param id 投票主题ID
     * @return 结果
     */
    @Override
    public int deleteVoteTopicsById(Long id)
    {
        return voteTopicsMapper.deleteVoteTopicsById(id);
    }
}
